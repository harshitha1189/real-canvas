// ---------------------- Canvas Manager ----------------------

import ToolManager from './tools/ToolManager.js';

class CanvasManager {
    constructor(canvasId, cursorCanvasId) {
        this.canvas = document.getElementById(canvasId);
        this.cursorCanvas = document.getElementById(cursorCanvasId);
        this.ctx = this.canvas.getContext('2d');
        this.cursorCtx = this.cursorCanvas.getContext('2d');
        this.currentColor = '#2563eb';
        this.strokeWidth = 12;
        this.history = [];
        this.historyIndex = -1;
        this.maxHistorySize = 100;
        this.remoteCursors = new Map();
        this.cursorTimeout = 2000;
        // Add ToolManager
        this.toolManager = new ToolManager(this);
        this.setupCanvas();
        this.setupEventListeners();
    }
    setupCanvas() {
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.globalCompositeOperation = 'source-over';
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        setTimeout(() => {
            if (this.history.length === 0) this.saveToHistory();
        }, 100);
    }
    resizeCanvas() {
        const container = this.canvas.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            this.cursorCanvas.width = rect.width;
            this.cursorCanvas.height = rect.height;
            if (this.history.length === 0) {
                this.saveToHistory();
            } else {
                this.redraw();
            }
        }
    }
    setupEventListeners() {
        // Unified pointer event delegation
        const pointerDown = e => {
            const coords = this.getCanvasCoordinates(e);
            this.toolManager.onPointerDown(coords.x, coords.y, e);
        };
        const pointerMove = e => {
            const coords = this.getCanvasCoordinates(e);
            this.toolManager.onPointerMove(coords.x, coords.y, e);
        };
        const pointerUp = e => {
            const coords = this.getCanvasCoordinates(e);
            this.toolManager.onPointerUp(coords.x, coords.y, e);
        };
        this.canvas.addEventListener('mousedown', pointerDown);
        this.canvas.addEventListener('mousemove', pointerMove);
        this.canvas.addEventListener('mouseup', pointerUp);
        this.canvas.addEventListener('mouseleave', pointerUp);
        this.canvas.addEventListener('touchstart', e => { e.preventDefault(); pointerDown(e); });
        this.canvas.addEventListener('touchmove', e => { e.preventDefault(); pointerMove(e); });
        this.canvas.addEventListener('touchend', pointerUp);
    }
    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        if (e.touches) {
            return {
                x: (e.touches[0].clientX - rect.left) * scaleX,
                y: (e.touches[0].clientY - rect.top) * scaleY
            };
        }
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }
    setTool(toolName) {
        this.toolManager.setActiveTool(toolName);
    }
    setColor(color) {
        this.currentColor = color;
        this.toolManager.notifySettingChange();
    }
    setStrokeWidth(width) {
        this.strokeWidth = width;
        this.toolManager.notifySettingChange();
    }
    redraw() {
        if (this.history.length === 0) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.saveToHistory();
        } else if (this.historyIndex >= 0 && this.history[this.historyIndex]) {
            this.ctx.putImageData(this.history[this.historyIndex], 0, 0);
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        // Draw preview (e.g. for Rectangle/Circle)
        this.toolManager.onDraw(this.ctx);
    }
    saveToHistory() {
        if (this.canvas.width === 0 || this.canvas.height === 0) return;
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        try {
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            this.history.push(imageData);
            if (this.history.length > this.maxHistorySize) {
                this.history.shift();
            } else {
                this.historyIndex++;
            }
        } catch (e) {
            console.warn('Failed to save to history:', e);
        }
    }
    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.redraw();
            return true;
        }
        return false;
    }
    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.redraw();
            return true;
        }
        return false;
    }
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.history = [];
        this.historyIndex = -1;
        this.saveToHistory();
    }
    // Remote events remain as before (drawRemotePath, drawRemoteCursor, etc.)
    // ...
}

export default CanvasManager;

