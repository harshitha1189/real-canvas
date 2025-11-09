// ---------------------- Drawing State Manager ----------------------

class DrawingState {
    constructor(roomId) {
        this.roomId = roomId;
        this.operations = [];
        this.currentIndex = -1;
        this.maxOperations = 1000;
        this.imageData = null;
        this.canvasWidth = 1920;
        this.canvasHeight = 1080;
    }

    addOperation(operation) {
        if (this.currentIndex < this.operations.length - 1) {
            this.operations = this.operations.slice(0, this.currentIndex + 1);
        }

        operation.timestamp = Date.now();
        operation.id = this.generateOperationId();
        this.operations.push(operation);

        if (this.operations.length > this.maxOperations) {
            this.operations.shift();
        } else {
            this.currentIndex++;
        }

        return operation.id;
    }

    undo() {
        if (this.currentIndex >= 0) {
            const operation = this.operations[this.currentIndex];
            this.currentIndex--;
            return operation;
        }
        return null;
    }

    redo() {
        if (this.currentIndex < this.operations.length - 1) {
            this.currentIndex++;
            return this.operations[this.currentIndex];
        }
        return null;
    }

    getState() {
        return {
            operations: this.operations.slice(0, this.currentIndex + 1),
            currentIndex: this.currentIndex,
            imageData: this.imageData
        };
    }

    setImageData(imageData) {
        this.imageData = imageData;
    }

    clear() {
        this.operations = [];
        this.currentIndex = -1;
        this.imageData = null;
    }

    generateOperationId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

// ---------------------- Room Drawing State Manager ----------------------

class RoomDrawingState {
    constructor() {
        this.rooms = new Map();
    }

    getRoomState(roomId) {
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, new DrawingState(roomId));
        }
        return this.rooms.get(roomId);
    }

    addDrawingOperation(roomId, operation) {
        const state = this.getRoomState(roomId);
        return state.addOperation({
            type: 'draw',
            userId: operation.userId,
            path: operation.path,
            color: operation.color,
            strokeWidth: operation.strokeWidth
        });
    }

    undoOperation(roomId) {
        const state = this.getRoomState(roomId);
        return state.undo();
    }

    redoOperation(roomId) {
        const state = this.getRoomState(roomId);
        return state.redo();
    }

    clearRoom(roomId) {
        const state = this.getRoomState(roomId);
        state.clear();
    }

    getRoomOperations(roomId) {
        const state = this.getRoomState(roomId);
        return state.getState();
    }

    setRoomImageData(roomId, imageData) {
        const state = this.getRoomState(roomId);
        state.setImageData(imageData);
    }

    removeRoom(roomId) {
        this.rooms.delete(roomId);
    }
}

export default RoomDrawingState;

