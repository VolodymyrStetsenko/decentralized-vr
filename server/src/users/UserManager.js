/**
 * UserManager - Handles user management and authentication
 * 
 * @author Volodymyr Stetsenko
 */

export class UserManager {
    constructor() {
        this.users = new Map(); // socketId -> user mapping
        this.usersByPeerId = new Map(); // peerId -> user mapping
        this.isInitialized = false;
    }

    async init() {
        console.log('Initializing User Manager...');
        this.isInitialized = true;
        console.log('User Manager initialized');
    }

    async registerUser(socketId, userData) {
        if (this.users.has(socketId)) {
            throw new Error('User already registered');
        }
        
        const user = {
            id: this.generateUserId(),
            socketId,
            username: userData.username || `User_${Date.now()}`,
            peerId: userData.peerId || null,
            avatar: userData.avatar || this.getDefaultAvatar(),
            position: { x: 0, y: 1.6, z: 0 },
            rotation: { x: 0, y: 0, z: 0 },
            currentRoom: null,
            isOnline: true,
            registeredAt: Date.now(),
            lastActivity: Date.now(),
            permissions: {
                canCreateRooms: true,
                canJoinRooms: true,
                canChat: true,
                canVoiceChat: true
            }
        };
        
        this.users.set(socketId, user);
        
        if (user.peerId) {
            this.usersByPeerId.set(user.peerId, user);
        }
        
        console.log(`User registered: ${user.id} (${user.username})`);
        return user;
    }

    getUser(socketId) {
        return this.users.get(socketId);
    }

    getUserByPeerId(peerId) {
        return this.usersByPeerId.get(peerId);
    }

    getUserById(userId) {
        for (const user of this.users.values()) {
            if (user.id === userId) {
                return user;
            }
        }
        return null;
    }

    removeUser(socketId) {
        const user = this.users.get(socketId);
        if (user) {
            this.users.delete(socketId);
            
            if (user.peerId) {
                this.usersByPeerId.delete(user.peerId);
            }
            
            console.log(`User removed: ${user.id} (${user.username})`);
            return user;
        }
        return null;
    }

    updateUserPosition(socketId, position, rotation) {
        const user = this.users.get(socketId);
        if (user) {
            user.position = position;
            user.rotation = rotation;
            user.lastActivity = Date.now();
        }
    }

    updateUserRoom(socketId, roomId) {
        const user = this.users.get(socketId);
        if (user) {
            user.currentRoom = roomId;
            user.lastActivity = Date.now();
        }
    }

    updateUserAvatar(socketId, avatarData) {
        const user = this.users.get(socketId);
        if (user) {
            user.avatar = { ...user.avatar, ...avatarData };
            user.lastActivity = Date.now();
            return user.avatar;
        }
        return null;
    }

    updateUserPermissions(socketId, permissions) {
        const user = this.users.get(socketId);
        if (user) {
            user.permissions = { ...user.permissions, ...permissions };
            user.lastActivity = Date.now();
            return user.permissions;
        }
        return null;
    }

    getConnectedUsers() {
        return Array.from(this.users.values()).filter(user => user.isOnline);
    }

    getUsersInRoom(roomId) {
        return Array.from(this.users.values()).filter(user => user.currentRoom === roomId);
    }

    getUserStats() {
        const users = Array.from(this.users.values());
        return {
            totalUsers: users.length,
            onlineUsers: users.filter(u => u.isOnline).length,
            usersInRooms: users.filter(u => u.currentRoom).length
        };
    }

    getDefaultAvatar() {
        return {
            type: 'basic',
            headColor: '#ffdbac',
            bodyColor: '#4169e1',
            height: 1.7,
            accessories: []
        };
    }

    generateUserId() {
        return 'user_' + Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    }

    // User moderation methods
    async banUser(userId, reason, moderatorId, duration = null) {
        const user = this.getUserById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        
        user.isBanned = true;
        user.banReason = reason;
        user.bannedBy = moderatorId;
        user.bannedAt = Date.now();
        user.banDuration = duration;
        
        console.log(`User ${userId} banned by ${moderatorId}: ${reason}`);
        return true;
    }

    async unbanUser(userId, moderatorId) {
        const user = this.getUserById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        
        user.isBanned = false;
        user.banReason = null;
        user.bannedBy = null;
        user.bannedAt = null;
        user.banDuration = null;
        user.unbannedBy = moderatorId;
        user.unbannedAt = Date.now();
        
        console.log(`User ${userId} unbanned by ${moderatorId}`);
        return true;
    }

    async muteUser(userId, reason, moderatorId, duration = null) {
        const user = this.getUserById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        
        user.isMuted = true;
        user.muteReason = reason;
        user.mutedBy = moderatorId;
        user.mutedAt = Date.now();
        user.muteDuration = duration;
        
        console.log(`User ${userId} muted by ${moderatorId}: ${reason}`);
        return true;
    }

    async unmuteUser(userId, moderatorId) {
        const user = this.getUserById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        
        user.isMuted = false;
        user.muteReason = null;
        user.mutedBy = null;
        user.mutedAt = null;
        user.muteDuration = null;
        user.unmutedBy = moderatorId;
        user.unmutedAt = Date.now();
        
        console.log(`User ${userId} unmuted by ${moderatorId}`);
        return true;
    }

    // Check if user can perform action
    canUserPerformAction(userId, action) {
        const user = this.getUserById(userId);
        if (!user) return false;
        
        if (user.isBanned) return false;
        
        switch (action) {
            case 'chat':
                return user.permissions.canChat && !user.isMuted;
            case 'voiceChat':
                return user.permissions.canVoiceChat && !user.isMuted;
            case 'createRoom':
                return user.permissions.canCreateRooms;
            case 'joinRoom':
                return user.permissions.canJoinRooms;
            default:
                return false;
        }
    }

    // Cleanup inactive users
    cleanupInactiveUsers(maxInactiveTime = 30 * 60 * 1000) { // 30 minutes
        const now = Date.now();
        const usersToRemove = [];
        
        for (const [socketId, user] of this.users) {
            if (!user.isOnline && (now - user.lastActivity) > maxInactiveTime) {
                usersToRemove.push(socketId);
            }
        }
        
        usersToRemove.forEach(socketId => {
            this.removeUser(socketId);
        });
        
        return usersToRemove.length;
    }
}

