/**
 * NetworkManager - Handles peer-to-peer networking using libp2p
 * Enables federated virtual world connections
 * 
 * @author Volodymyr Stetsenko
 */

import { createLibp2p } from 'libp2p';
import { webSockets } from '@libp2p/websockets';
import { noise } from '@libp2p/noise';
import { mplex } from '@libp2p/mplex';
import { webRTC } from '@libp2p/webrtc';

export class NetworkManager extends EventTarget {
    constructor() {
        super();
        this.node = null;
        this.peers = new Map();
        this.rooms = new Map();
        this.currentRoom = null;
        this.isInitialized = false;
    }

    async init() {
        console.log('Initializing Network Manager...');
        
        try {
            // Create libp2p node
            this.node = await createLibp2p({
                addresses: {
                    listen: ['/webrtc']
                },
                transports: [
                    webSockets(),
                    webRTC()
                ],
                connectionEncryption: [noise()],
                streamMuxers: [mplex()],
                connectionGater: {
                    denyDialMultiaddr: () => false
                }
            });

            // Setup event listeners
            this.setupEventListeners();
            
            // Start the node
            await this.node.start();
            
            this.isInitialized = true;
            console.log('Network Manager initialized. Peer ID:', this.node.peerId.toString());
            
        } catch (error) {
            console.error('Failed to initialize Network Manager:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Peer connection events
        this.node.addEventListener('peer:connect', (event) => {
            const peerId = event.detail.toString();
            console.log('Peer connected:', peerId);
            this.peers.set(peerId, { id: peerId, connected: true });
            this.dispatchEvent(new CustomEvent('peerConnected', { detail: peerId }));
        });

        this.node.addEventListener('peer:disconnect', (event) => {
            const peerId = event.detail.toString();
            console.log('Peer disconnected:', peerId);
            this.peers.delete(peerId);
            this.dispatchEvent(new CustomEvent('peerDisconnected', { detail: peerId }));
        });

        // Handle incoming streams
        this.node.handle('/decentralized-vr/1.0.0', ({ stream }) => {
            this.handleIncomingStream(stream);
        });
    }

    async handleIncomingStream(stream) {
        console.log('Handling incoming stream');
        
        // Read data from stream
        const decoder = new TextDecoder();
        const reader = stream.source[Symbol.asyncIterator]();
        
        try {
            for await (const chunk of reader) {
                const message = decoder.decode(chunk.subarray());
                this.handleMessage(JSON.parse(message));
            }
        } catch (error) {
            console.error('Error handling stream:', error);
        }
    }

    handleMessage(message) {
        console.log('Received message:', message);
        
        switch (message.type) {
            case 'userPosition':
                this.dispatchEvent(new CustomEvent('userPositionUpdate', { 
                    detail: message.data 
                }));
                break;
                
            case 'userJoined':
                this.dispatchEvent(new CustomEvent('userJoined', { 
                    detail: message.data 
                }));
                break;
                
            case 'userLeft':
                this.dispatchEvent(new CustomEvent('userLeft', { 
                    detail: message.data 
                }));
                break;
                
            case 'roomInvite':
                this.handleRoomInvite(message.data);
                break;
                
            default:
                console.warn('Unknown message type:', message.type);
        }
    }

    async connectToPeer(peerId) {
        if (!this.isInitialized) {
            throw new Error('Network Manager not initialized');
        }
        
        try {
            console.log('Connecting to peer:', peerId);
            
            // Create multiaddr for the peer
            const multiaddr = `/p2p/${peerId}`;
            
            // Dial the peer
            const connection = await this.node.dial(multiaddr);
            
            console.log('Connected to peer:', peerId);
            return connection;
            
        } catch (error) {
            console.error('Failed to connect to peer:', error);
            throw error;
        }
    }

    async sendMessage(peerId, message) {
        try {
            const stream = await this.node.dialProtocol(peerId, '/decentralized-vr/1.0.0');
            const encoder = new TextEncoder();
            const data = encoder.encode(JSON.stringify(message));
            
            await stream.sink([data]);
            await stream.close();
            
        } catch (error) {
            console.error('Failed to send message:', error);
            throw error;
        }
    }

    async broadcastMessage(message) {
        const promises = [];
        
        for (const [peerId] of this.peers) {
            promises.push(this.sendMessage(peerId, message));
        }
        
        await Promise.allSettled(promises);
    }

    async createRoom() {
        const roomId = this.generateRoomId();
        
        const room = {
            id: roomId,
            creator: this.node.peerId.toString(),
            members: [this.node.peerId.toString()],
            created: Date.now()
        };
        
        this.rooms.set(roomId, room);
        this.currentRoom = roomId;
        
        console.log('Room created:', roomId);
        return roomId;
    }

    async joinRoom(roomId, inviterPeerId) {
        try {
            // Connect to the room creator/inviter
            await this.connectToPeer(inviterPeerId);
            
            // Send join request
            await this.sendMessage(inviterPeerId, {
                type: 'joinRoom',
                data: {
                    roomId,
                    userId: this.node.peerId.toString()
                }
            });
            
            this.currentRoom = roomId;
            console.log('Joined room:', roomId);
            
        } catch (error) {
            console.error('Failed to join room:', error);
            throw error;
        }
    }

    async leaveRoom() {
        if (this.currentRoom) {
            await this.broadcastMessage({
                type: 'userLeft',
                data: {
                    userId: this.node.peerId.toString(),
                    roomId: this.currentRoom
                }
            });
            
            this.currentRoom = null;
        }
    }

    handleRoomInvite(data) {
        console.log('Received room invite:', data);
        
        // You could show a UI prompt here
        const accept = confirm(`Join room ${data.roomId}?`);
        
        if (accept) {
            this.joinRoom(data.roomId, data.inviterPeerId);
        }
    }

    async sendUserPosition(position, rotation) {
        if (this.currentRoom) {
            await this.broadcastMessage({
                type: 'userPosition',
                data: {
                    userId: this.node.peerId.toString(),
                    position,
                    rotation,
                    timestamp: Date.now()
                }
            });
        }
    }

    generateRoomId() {
        return Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    }

    getPeerId() {
        return this.node ? this.node.peerId.toString() : null;
    }

    getConnectedPeers() {
        return Array.from(this.peers.keys());
    }

    async disconnect() {
        if (this.currentRoom) {
            await this.leaveRoom();
        }
        
        if (this.node) {
            await this.node.stop();
            this.isInitialized = false;
            console.log('Network Manager disconnected');
        }
    }
}

