/**
 * DecentralizedVR Server
 * Federated server node for the DecentralizedVR platform
 * 
 * @author Volodymyr Stetsenko
 * @license MIT
 */

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { FederationManager } from './src/federation/FederationManager.js';
import { RoomManager } from './src/rooms/RoomManager.js';
import { UserManager } from './src/users/UserManager.js';

// Load environment variables
dotenv.config();

class DecentralizedVRServer {
    constructor() {
        this.app = express();
        this.server = createServer(this.app);
        this.io = new Server(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        
        this.port = process.env.PORT || 8080;
        this.host = process.env.HOST || '0.0.0.0';
        
        // Managers
        this.federation = new FederationManager();
        this.rooms = new RoomManager();
        this.users = new UserManager();
        
        this.isRunning = false;
    }

    async init() {
        console.log('Initializing DecentralizedVR Server...');
        
        // Setup middleware
        this.setupMiddleware();
        
        // Setup routes
        this.setupRoutes();
        
        // Setup Socket.IO
        this.setupSocketIO();
        
        // Initialize managers
        await this.federation.init();
        await this.rooms.init();
        await this.users.init();
        
        console.log('DecentralizedVR Server initialized');
    }

    setupMiddleware() {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: false // Disable for WebXR compatibility
        }));
        
        // CORS middleware
        this.app.use(cors({
            origin: "*",
            credentials: true
        }));
        
        // JSON parsing
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        
        // Static files (for serving client if needed)
        this.app.use(express.static('public'));
    }

    setupRoutes() {
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                version: '0.1.0',
                peerId: this.federation.getPeerId()
            });
        });
        
        // Server info
        this.app.get('/info', (req, res) => {
            res.json({
                name: 'DecentralizedVR Server',
                version: '0.1.0',
                author: 'Volodymyr Stetsenko',
                peerId: this.federation.getPeerId(),
                connectedPeers: this.federation.getConnectedPeers().length,
                activeRooms: this.rooms.getActiveRooms().length,
                connectedUsers: this.users.getConnectedUsers().length
            });
        });
        
        // Federation endpoints
        this.app.get('/federation/peers', (req, res) => {
            res.json({
                peers: this.federation.getConnectedPeers()
            });
        });
        
        this.app.post('/federation/connect', async (req, res) => {
            try {
                const { peerId } = req.body;
                await this.federation.connectToPeer(peerId);
                res.json({ success: true, message: 'Connected to peer' });
            } catch (error) {
                res.status(400).json({ error: error.message });
            }
        });
        
        // Room endpoints
        this.app.get('/rooms', (req, res) => {
            res.json({
                rooms: this.rooms.getPublicRooms()
            });
        });
        
        this.app.post('/rooms', async (req, res) => {
            try {
                const { name, description, isPublic = true } = req.body;
                const room = await this.rooms.createRoom(name, description, isPublic);
                res.json(room);
            } catch (error) {
                res.status(400).json({ error: error.message });
            }
        });
        
        // 404 handler
        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Not Found',
                message: 'The requested resource was not found'
            });
        });
    }

    setupSocketIO() {
        this.io.on('connection', (socket) => {
            console.log('User connected:', socket.id);
            
            // User authentication/registration
            socket.on('register', async (userData) => {
                try {
                    const user = await this.users.registerUser(socket.id, userData);
                    socket.emit('registered', user);
                    console.log('User registered:', user.id);
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Room management
            socket.on('joinRoom', async (roomId) => {
                try {
                    const user = this.users.getUser(socket.id);
                    if (!user) {
                        throw new Error('User not registered');
                    }
                    
                    await this.rooms.joinRoom(roomId, user);
                    socket.join(roomId);
                    
                    // Notify other users in the room
                    socket.to(roomId).emit('userJoined', {
                        userId: user.id,
                        userData: user
                    });
                    
                    // Send current room state to the new user
                    const roomUsers = this.rooms.getRoomUsers(roomId);
                    socket.emit('roomState', {
                        roomId,
                        users: roomUsers
                    });
                    
                    console.log(`User ${user.id} joined room ${roomId}`);
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            socket.on('leaveRoom', async (roomId) => {
                try {
                    const user = this.users.getUser(socket.id);
                    if (user) {
                        await this.rooms.leaveRoom(roomId, user);
                        socket.leave(roomId);
                        
                        // Notify other users
                        socket.to(roomId).emit('userLeft', {
                            userId: user.id
                        });
                        
                        console.log(`User ${user.id} left room ${roomId}`);
                    }
                } catch (error) {
                    socket.emit('error', { message: error.message });
                }
            });
            
            // Position updates
            socket.on('updatePosition', (data) => {
                const user = this.users.getUser(socket.id);
                if (user && user.currentRoom) {
                    // Update user position
                    this.users.updateUserPosition(socket.id, data.position, data.rotation);
                    
                    // Broadcast to other users in the same room
                    socket.to(user.currentRoom).emit('userPositionUpdate', {
                        userId: user.id,
                        position: data.position,
                        rotation: data.rotation,
                        timestamp: Date.now()
                    });
                }
            });
            
            // Chat messages
            socket.on('chatMessage', (data) => {
                const user = this.users.getUser(socket.id);
                if (user && user.currentRoom) {
                    const message = {
                        userId: user.id,
                        username: user.username,
                        message: data.message,
                        timestamp: Date.now()
                    };
                    
                    // Broadcast to all users in the room
                    this.io.to(user.currentRoom).emit('chatMessage', message);
                }
            });
            
            // Disconnect handling
            socket.on('disconnect', async () => {
                console.log('User disconnected:', socket.id);
                
                const user = this.users.getUser(socket.id);
                if (user) {
                    // Leave all rooms
                    if (user.currentRoom) {
                        socket.to(user.currentRoom).emit('userLeft', {
                            userId: user.id
                        });
                        await this.rooms.leaveRoom(user.currentRoom, user);
                    }
                    
                    // Remove user
                    this.users.removeUser(socket.id);
                }
            });
        });
    }

    async start() {
        if (this.isRunning) {
            console.log('Server is already running');
            return;
        }
        
        try {
            await this.init();
            
            this.server.listen(this.port, this.host, () => {
                console.log(`DecentralizedVR Server running on http://${this.host}:${this.port}`);
                console.log(`Peer ID: ${this.federation.getPeerId()}`);
                this.isRunning = true;
            });
            
        } catch (error) {
            console.error('Failed to start server:', error);
            process.exit(1);
        }
    }

    async stop() {
        if (!this.isRunning) {
            return;
        }
        
        console.log('Stopping DecentralizedVR Server...');
        
        // Close Socket.IO
        this.io.close();
        
        // Stop federation
        await this.federation.stop();
        
        // Close HTTP server
        this.server.close(() => {
            console.log('DecentralizedVR Server stopped');
            this.isRunning = false;
        });
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('Received SIGINT, shutting down gracefully...');
    if (global.server) {
        await global.server.stop();
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down gracefully...');
    if (global.server) {
        await global.server.stop();
    }
    process.exit(0);
});

// Start server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const server = new DecentralizedVRServer();
    global.server = server;
    server.start();
}

export default DecentralizedVRServer;

