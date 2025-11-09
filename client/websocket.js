// ---------------------- WebSocket Client ----------------------

class WebSocketClient {
    constructor(socket) {
        this.socket = socket;
        this.userId = null;
        this.roomId = 'default';
        this.callbacks = {};
        
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.userId = this.socket.id;
            this.trigger('connected');
            this.emit('join-room', { roomId: this.roomId });
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
        });

        this.socket.on('error', (error) => {
            console.error('WebSocket error:', error);
            if (this.callbacks.error) {
                this.callbacks.error(error);
            }
        });

        this.socket.on('user-joined', (data) => {
            if (this.callbacks.userJoined) {
                this.callbacks.userJoined(data);
            }
        });

        this.socket.on('user-left', (data) => {
            if (this.callbacks.userLeft) {
                this.callbacks.userLeft(data);
            }
        });

        this.socket.on('users-updated', (data) => {
            if (this.callbacks.usersUpdated) {
                this.callbacks.usersUpdated(data);
            }
        });

        this.socket.on('drawing-start', (data) => {
            if (this.callbacks.drawingStart) {
                this.callbacks.drawingStart(data);
            }
        });

        this.socket.on('drawing-update', (data) => {
            if (this.callbacks.drawingUpdate) {
                this.callbacks.drawingUpdate(data);
            }
        });

        this.socket.on('drawing-end', (data) => {
            if (this.callbacks.drawingEnd) {
                this.callbacks.drawingEnd(data);
            }
        });

        this.socket.on('cursor-move', (data) => {
            if (this.callbacks.cursorMove) {
                this.callbacks.cursorMove(data);
            }
        });

        this.socket.on('undo-action', (data) => {
            if (this.callbacks.undoAction) {
                this.callbacks.undoAction(data);
            }
        });

        this.socket.on('redo-action', (data) => {
            if (this.callbacks.redoAction) {
                this.callbacks.redoAction(data);
            }
        });

        this.socket.on('clear-canvas', (data) => {
            if (this.callbacks.clearCanvas) {
                this.callbacks.clearCanvas(data);
            }
        });

        this.socket.on('canvas-state', (data) => {
            if (this.callbacks.canvasState) {
                this.callbacks.canvasState(data);
            }
        });
    }

    // ---------------------- Event Registration ----------------------

    on(event, callback) {
        this.callbacks[event] = callback;
    }
    
    trigger(event, data) {
        if (this.callbacks[event]) {
            this.callbacks[event](data);
        }
    }

    off(event) {
        delete this.callbacks[event];
    }

    // ---------------------- Emit Methods ----------------------

    emit(event, data) {
        this.socket.emit(event, data);
    }

    sendDrawingStart(x, y, color, strokeWidth) {
        this.emit('drawing-start', {
            roomId: this.roomId,
            x,
            y,
            tool: 'brush',
            color: color,
            strokeWidth: strokeWidth
        });
    }

    sendDrawingUpdate(path) {
        if (path && path.length > 0) {
            this.emit('drawing-update', {
                roomId: this.roomId,
                path: path
            });
        }
    }

    sendDrawingEnd(path, color, strokeWidth) {
        this.emit('drawing-end', {
            roomId: this.roomId,
            path: path,
            color: color,
            strokeWidth: strokeWidth
        });
    }

    sendCursorMove(x, y) {
        this.emit('cursor-move', {
            roomId: this.roomId,
            x,
            y
        });
    }

    sendUndo() {
        this.emit('undo-action', {
            roomId: this.roomId
        });
    }

    sendRedo() {
        this.emit('redo-action', {
            roomId: this.roomId
        });
    }

    sendClearCanvas() {
        this.emit('clear-canvas', {
            roomId: this.roomId
        });
    }

    requestCanvasState() {
        this.emit('request-canvas-state', {
            roomId: this.roomId
        });
    }

    // ---------------------- Connection Management ----------------------

    disconnect() {
        this.socket.disconnect();
    }

    reconnect() {
        this.socket.connect();
    }

    isConnected() {
        return this.socket.connected;
    }
}

export default WebSocketClient;

