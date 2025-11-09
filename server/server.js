// ---------------------- Server Setup ----------------------

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import RoomManager from './rooms.js';
import RoomDrawingState from './drawing-state.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

const roomManager = new RoomManager();
const drawingState = new RoomDrawingState();

const PORT = process.env.PORT || 3000;

// ---------------------- Static Files ----------------------

app.use(express.static('client'));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile('index.html', { root: './client' });
});

// ---------------------- Socket.io Connection ----------------------

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    let currentRoomId = null;

    // ---------------------- Room Management ----------------------

    socket.on('join-room', (data) => {
        try {
            const { roomId } = data;
            currentRoomId = roomId || 'default';

            const room = roomManager.addUserToRoom(currentRoomId, socket.id, {
                socketId: socket.id
            });

            socket.join(currentRoomId);

            const users = room.getUsers();
            socket.emit('users-updated', { users });

            socket.broadcast.to(currentRoomId).emit('user-joined', {
                userId: socket.id,
                roomId: currentRoomId
            });

            io.to(currentRoomId).emit('users-updated', {
                users: room.getUsers()
            });

            const state = drawingState.getRoomOperations(currentRoomId);
            if (state.imageData) {
                socket.emit('canvas-state', {
                    imageData: state.imageData,
                    roomId: currentRoomId
                });
            }

            console.log(`User ${socket.id} joined room ${currentRoomId}`);
        } catch (error) {
            console.error('Error joining room:', error);
            socket.emit('error', { message: 'Failed to join room' });
        }
    });

    // ---------------------- Drawing Events ----------------------

    socket.on('drawing-start', (data) => {
        if (!currentRoomId) return;

        socket.broadcast.to(currentRoomId).emit('drawing-start', {
            ...data,
            userId: socket.id
        });
    });

    socket.on('drawing-update', (data) => {
        if (!currentRoomId) return;

        socket.broadcast.to(currentRoomId).emit('drawing-update', {
            ...data,
            userId: socket.id
        });
    });

    socket.on('drawing-end', (data) => {
        if (!currentRoomId) return;

        try {
            drawingState.addDrawingOperation(currentRoomId, {
                userId: socket.id,
                path: data.path,
                color: data.color,
                strokeWidth: data.strokeWidth
            });

            socket.broadcast.to(currentRoomId).emit('drawing-end', {
                ...data,
                userId: socket.id
            });
        } catch (error) {
            console.error('Error handling drawing-end:', error);
        }
    });

    socket.on('cursor-move', (data) => {
        if (!currentRoomId) return;

        socket.broadcast.to(currentRoomId).emit('cursor-move', {
            ...data,
            userId: socket.id
        });
    });

    // ---------------------- Undo/Redo ----------------------

    socket.on('undo-action', (data) => {
        if (!currentRoomId) return;

        try {
            const operation = drawingState.undoOperation(currentRoomId);
            if (operation) {
                io.to(currentRoomId).emit('undo-action', {
                    userId: socket.id,
                    roomId: currentRoomId,
                    operation
                });
            }
        } catch (error) {
            console.error('Error handling undo:', error);
        }
    });

    socket.on('redo-action', (data) => {
        if (!currentRoomId) return;

        try {
            const operation = drawingState.redoOperation(currentRoomId);
            if (operation) {
                io.to(currentRoomId).emit('redo-action', {
                    userId: socket.id,
                    roomId: currentRoomId,
                    operation
                });
            }
        } catch (error) {
            console.error('Error handling redo:', error);
        }
    });

    // ---------------------- Canvas Management ----------------------

    socket.on('clear-canvas', (data) => {
        if (!currentRoomId) return;

        try {
            drawingState.clearRoom(currentRoomId);
            io.to(currentRoomId).emit('clear-canvas', {
                userId: socket.id,
                roomId: currentRoomId
            });
        } catch (error) {
            console.error('Error clearing canvas:', error);
        }
    });

    socket.on('request-canvas-state', (data) => {
        if (!currentRoomId) return;

        try {
            const state = drawingState.getRoomOperations(currentRoomId);
            socket.emit('canvas-state', {
                imageData: state.imageData,
                roomId: currentRoomId
            });
        } catch (error) {
            console.error('Error getting canvas state:', error);
        }
    });

    // ---------------------- Disconnection ----------------------

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);

        if (currentRoomId) {
            roomManager.removeUserFromRoom(currentRoomId, socket.id);

            socket.broadcast.to(currentRoomId).emit('user-left', {
                userId: socket.id,
                roomId: currentRoomId
            });

            const room = roomManager.getRoom(currentRoomId);
            if (room) {
                io.to(currentRoomId).emit('users-updated', {
                    users: room.getUsers()
                });
            }
        }
    });

    // ---------------------- Error Handling ----------------------

    socket.on('error', (error) => {
        console.error(`Socket error for ${socket.id}:`, error);
    });
});

// ---------------------- Server Start ----------------------

httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

