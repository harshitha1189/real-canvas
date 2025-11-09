// ---------------------- Room Manager ----------------------

class Room {
    constructor(roomId) {
        this.roomId = roomId;
        this.users = new Map();
        this.createdAt = Date.now();
    }

    addUser(userId, userData) {
        this.users.set(userId, {
            id: userId,
            name: userData.name || `User ${userId.slice(0, 6)}`,
            joinedAt: Date.now(),
            ...userData
        });
    }

    removeUser(userId) {
        return this.users.delete(userId);
    }

    getUser(userId) {
        return this.users.get(userId);
    }

    getUsers() {
        return Array.from(this.users.values());
    }

    getUserCount() {
        return this.users.size;
    }

    isEmpty() {
        return this.users.size === 0;
    }
}

// ---------------------- Room Manager ----------------------

class RoomManager {
    constructor() {
        this.rooms = new Map();
    }

    getRoom(roomId) {
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, new Room(roomId));
        }
        return this.rooms.get(roomId);
    }

    addUserToRoom(roomId, userId, userData = {}) {
        const room = this.getRoom(roomId);
        room.addUser(userId, userData);
        return room;
    }

    removeUserFromRoom(roomId, userId) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.removeUser(userId);
            if (room.isEmpty()) {
                this.rooms.delete(roomId);
            }
            return true;
        }
        return false;
    }

    getRoomUsers(roomId) {
        const room = this.rooms.get(roomId);
        return room ? room.getUsers() : [];
    }

    getUserRoom(userId) {
        for (const [roomId, room] of this.rooms.entries()) {
            if (room.getUser(userId)) {
                return roomId;
            }
        }
        return null;
    }

    broadcastToRoom(roomId, event, data, excludeUserId = null) {
        const room = this.rooms.get(roomId);
        if (!room) return;

        const users = room.getUsers();
        return users.filter(user => user.id !== excludeUserId).map(user => user.id);
    }

    removeRoom(roomId) {
        this.rooms.delete(roomId);
    }

    getAllRooms() {
        return Array.from(this.rooms.keys());
    }
}

export default RoomManager;

