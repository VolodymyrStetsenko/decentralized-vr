/**
 * RoomManager - Handles virtual room management
 * 
 * @author Volodymyr Stetsenko
 */

export class RoomManager {
    constructor() {
        this.rooms = new Map();
        this.userRooms = new Map(); // userId -> roomId mapping
        this.isInitialized = false;
    }

    async init() {
        console.log('Initializing Room Manager...');
        
        // Create default public room
        await this.createRoom('lobby', 'Default public lobby', true, 'system');
        
        this.isInitialized = true;
        console.log('Room Manager initialized');
    }

    async createRoom(name, description = '', isPublic = true, creatorId = null) {
        const roomId = this.generateRoomId();
        
        const room = {
            id: roomId,
            name,
            description,
            isPublic,
            creatorId,
            users: new Map(),
            maxUsers: 50,
            created: Date.now(),
            lastActivity: Date.now(),
            settings: {
                allowVoiceChat: true,
                allowTextChat: true,
                allowUserGeneration: true,
                moderationEnabled: false
            }
        };
        
        this.rooms.set(roomId, room);
        
        console.log(`Room created: ${roomId} (${name})`);
        return room;
    }

    async joinRoom(roomId, user) {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        
        if (room.users.size >= room.maxUsers) {
            throw new Error('Room is full');
        }
        
        // Remove user from previous room if any
        const previousRoom = this.userRooms.get(user.id);
        if (previousRoom) {
            await this.leaveRoom(previousRoom, user);
        }
        
        // Add user to room
        room.users.set(user.id, {
            ...user,
            joinedAt: Date.now(),
            position: { x: 0, y: 1.6, z: 0 },
            rotation: { x: 0, y: 0, z: 0 }
        });
        
        this.userRooms.set(user.id, roomId);
        room.lastActivity = Date.now();
        
        console.log(`User ${user.id} joined room ${roomId}`);
        return room;
    }

    async leaveRoom(roomId, user) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        
        room.users.delete(user.id);
        this.userRooms.delete(user.id);
        room.lastActivity = Date.now();
        
        // Clean up empty rooms (except system rooms)
        if (room.users.size === 0 && room.creatorId !== 'system') {
            this.rooms.delete(roomId);
            console.log(`Empty room ${roomId} deleted`);
        }
        
        console.log(`User ${user.id} left room ${roomId}`);
    }

    getRoom(roomId) {
        return this.rooms.get(roomId);
    }

    getRoomUsers(roomId) {
        const room = this.rooms.get(roomId);
        return room ? Array.from(room.users.values()) : [];
    }

    getUserRoom(userId) {
        const roomId = this.userRooms.get(userId);
        return roomId ? this.rooms.get(roomId) : null;
    }

    getPublicRooms() {
        return Array.from(this.rooms.values())
            .filter(room => room.isPublic)
            .map(room => ({
                id: room.id,
                name: room.name,
                description: room.description,
                userCount: room.users.size,
                maxUsers: room.maxUsers,
                created: room.created,
                lastActivity: room.lastActivity
            }));
    }

    getActiveRooms() {
        return Array.from(this.rooms.values())
            .filter(room => room.users.size > 0);
    }

    updateUserPosition(userId, position, rotation) {
        const roomId = this.userRooms.get(userId);
        if (!roomId) return;
        
        const room = this.rooms.get(roomId);
        if (!room) return;
        
        const user = room.users.get(userId);
        if (user) {
            user.position = position;
            user.rotation = rotation;
            user.lastUpdate = Date.now();
            room.lastActivity = Date.now();
        }
    }

    getRoomStats() {
        return {
            totalRooms: this.rooms.size,
            publicRooms: Array.from(this.rooms.values()).filter(r => r.isPublic).length,
            activeRooms: this.getActiveRooms().length,
            totalUsers: Array.from(this.rooms.values()).reduce((sum, room) => sum + room.users.size, 0)
        };
    }

    generateRoomId() {
        return 'room_' + Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    }

    // Room moderation methods
    async kickUser(roomId, userId, moderatorId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        
        const moderator = room.users.get(moderatorId);
        if (!moderator || (moderator.id !== room.creatorId && !moderator.isModerator)) {
            throw new Error('Insufficient permissions');
        }
        
        const user = room.users.get(userId);
        if (!user) {
            throw new Error('User not in room');
        }
        
        room.users.delete(userId);
        this.userRooms.delete(userId);
        
        console.log(`User ${userId} kicked from room ${roomId} by ${moderatorId}`);
        return true;
    }

    async updateRoomSettings(roomId, settings, userId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        
        const user = room.users.get(userId);
        if (!user || (user.id !== room.creatorId && !user.isModerator)) {
            throw new Error('Insufficient permissions');
        }
        
        room.settings = { ...room.settings, ...settings };
        room.lastActivity = Date.now();
        
        console.log(`Room ${roomId} settings updated by ${userId}`);
        return room.settings;
    }

    // Cleanup inactive rooms
    cleanupInactiveRooms(maxInactiveTime = 24 * 60 * 60 * 1000) { // 24 hours
        const now = Date.now();
        const roomsToDelete = [];
        
        for (const [roomId, room] of this.rooms) {
            if (room.creatorId !== 'system' && 
                room.users.size === 0 && 
                (now - room.lastActivity) > maxInactiveTime) {
                roomsToDelete.push(roomId);
            }
        }
        
        roomsToDelete.forEach(roomId => {
            this.rooms.delete(roomId);
            console.log(`Cleaned up inactive room: ${roomId}`);
        });
        
        return roomsToDelete.length;
    }
}

