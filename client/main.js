// ---------------------- Application Initialization ----------------------

import CanvasManager from './canvas.js';
import WebSocketClient from './websocket.js';
import ToolManager from './tools/ToolManager.js';

class DrawingApp {
    constructor() {
        this.canvasManager = null;
        this.wsClient = null;
        this.currentUser = null;
        this.users = new Map();
        this.userColors = new Map();
        this.colorPalette = [
            '#00ff00', '#ff0000', '#ffff00', '#ff00ff',
            '#00ffff', '#ff8800', '#0088ff', '#8800ff'
        ];
        this.colorIndex = 0;
        
        this.init();
    }

    init() {
        this.setupSocket();
        this.setupCanvas();
        this.setupUI();
        this.setupEventHandlers();
    }

    setupSocket() {
        const socket = io();
        this.wsClient = new WebSocketClient(socket);
        
        this.wsClient.on('user-joined', (data) => this.handleUserJoined(data));
        this.wsClient.on('user-left', (data) => this.handleUserLeft(data));
        this.wsClient.on('users-updated', (data) => this.handleUsersUpdated(data));
        this.wsClient.on('drawing-start', (data) => this.handleDrawingStart(data));
        this.wsClient.on('drawing-update', (data) => this.handleDrawingUpdate(data));
        this.wsClient.on('drawing-end', (data) => this.handleDrawingEnd(data));
        this.wsClient.on('cursor-move', (data) => this.handleCursorMove(data));
        this.wsClient.on('undo-action', (data) => this.handleUndo(data));
        this.wsClient.on('redo-action', (data) => this.handleRedo(data));
        this.wsClient.on('clear-canvas', (data) => this.handleClearCanvas(data));
        this.wsClient.on('canvas-state', (data) => this.handleCanvasState(data));
        this.wsClient.on('error', (error) => this.handleError(error));
        
        this.wsClient.on('connected', () => {
            if (this.wsClient.userId) {
                this.currentUser = {
                    id: this.wsClient.userId,
                    name: `User ${this.wsClient.userId.slice(0, 6)}`,
                    color: this.assignColor(this.wsClient.userId)
                };
                this.updateUsersList();
            }
        });
        
        socket.on('connect', () => {
            console.log('Socket connected, userId:', socket.id);
        });
    }

    setupCanvas() {
        this.canvasManager = new CanvasManager('drawingCanvas', 'cursorCanvas');
        
        this.canvasManager.canvas.addEventListener('mousemove', (e) => {
            if (!this.canvasManager.isDrawing) {
                const coords = this.canvasManager.getCanvasCoordinates(e);
                this.wsClient.sendCursorMove(coords.x, coords.y);
            }
        });
    }

    setupUI() {
        this.setupTools();
        this.setupControls();
        this.setupColorPicker();
        this.hideEmptyState();
    }

    setupTools() {
        const toolItems = document.querySelectorAll('.tool-item');
        const brushButton = document.querySelector('.tool-item[data-tool="brush"]');
        // Create brush style menu
        let brushMenu = document.createElement('div');
        brushMenu.className = 'brush-menu';
        brushMenu.style.position = 'absolute';
        brushMenu.style.left = '60px';
        brushMenu.style.top = '0';
        brushMenu.style.background = '#fff';
        brushMenu.style.border = '1px solid #d1d5db';
        brushMenu.style.boxShadow = '0 2px 8px #0002';
        brushMenu.style.padding = '4px 0';
        brushMenu.style.display = 'none';
        brushMenu.style.zIndex = '999';
        const styles = [
          {type:'round', label:'Round', icon:`<svg width='28' height='28'><circle cx='14' cy='14' r='8' fill='#ddd' stroke='#333' stroke-width='2'/></svg>`},
          {type:'soft', label:'Soft', icon:`<svg width='28' height='28'><circle cx='14' cy='14' r='8' fill='url(#softFill)' stroke='#666'><defs><radialGradient id='softFill'><stop offset='70%' stop-color='#bbb' /><stop offset='100%' stop-color='#fff' stop-opacity='0'/></radialGradient></defs></circle></svg>`},
          {type:'square', label:'Square', icon:`<svg width='28' height='28'><rect x='7' y='7' width='14' height='14' fill='#bbb' stroke='#333' stroke-width='2'/></svg>`},
          {type:'calligraphy', label:'Calligraphy', icon:`<svg width='28' height='28'><ellipse cx='14' cy='14' rx='10' ry='5' fill='#bbb' stroke='#333' stroke-width='2' transform='rotate(-30 14 14)'/></svg>`}
        ];
        styles.forEach(style => {
          let btn = document.createElement('button');
          btn.title = style.label;
          btn.className = 'brush-style-btn';
          btn.innerHTML = style.icon + `<div style='font-size:10px; color:#333'>${style.label}</div>`;
          btn.style.display = 'block';
          btn.style.border = 'none';
          btn.style.width = '100%';
          btn.style.background='none';
          btn.style.padding='6px 8px';
          btn.style.cursor='pointer';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            brushMenu.style.display = 'none';
            this.canvasManager.toolManager.tools.brush.setStyle(style.type);
          });
          brushMenu.appendChild(btn);
        });
        brushButton.style.position = 'relative';
        brushButton.appendChild(brushMenu);
        let closeMenu = () => (brushMenu.style.display = 'none');
        brushButton.addEventListener('click', (e) => {
          document.querySelectorAll('.brush-menu').forEach(m=>{m.style.display='none';});
          brushMenu.style.display = brushMenu.style.display === 'block' ? 'none' : 'block';
          e.stopPropagation();
        });
        document.body.addEventListener('click', closeMenu);
        toolItems.forEach(item => {
          item.addEventListener('click', () => {
            toolItems.forEach(t => {
              t.classList.remove('active');
              t.setAttribute('aria-pressed', 'false');
            });
            item.classList.add('active');
            item.setAttribute('aria-pressed', 'true');
            const tool = item.dataset.tool;
            this.canvasManager.setTool(tool);
            if (tool === 'color') {
              document.getElementById('colorPickerSection').style.display = 'block';
            } else {
              document.getElementById('colorPickerSection').style.display = 'none';
            }
          });
        });
        this.canvasManager.setTool('brush');
    }

    setupControls() {
        const strokeWidthInput = document.getElementById('strokeWidth');
        const strokeWidthValue = document.getElementById('strokeWidthValue');
        
        strokeWidthInput.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            strokeWidthValue.textContent = `${value}px`;
            this.canvasManager.setStrokeWidth(value);
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            if (this.canvasManager.undo()) {
                if (this.wsClient && this.wsClient.isConnected()) {
                    this.wsClient.sendUndo();
                }
            }
        });

        document.getElementById('redoBtn').addEventListener('click', () => {
            if (this.canvasManager.redo()) {
                if (this.wsClient && this.wsClient.isConnected()) {
                    this.wsClient.sendRedo();
                }
            }
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('Clear the entire canvas?')) {
                this.canvasManager.clear();
                if (this.wsClient && this.wsClient.isConnected()) {
                    this.wsClient.sendClearCanvas();
                }
                this.hideEmptyState();
            }
        });

        document.getElementById('clearCanvasBtn').addEventListener('click', () => {
            this.canvasManager.clear();
            if (this.wsClient && this.wsClient.isConnected()) {
                this.wsClient.sendClearCanvas();
            }
            this.hideEmptyState();
        });
    }

    setupColorPicker() {
        const colorPicker = document.getElementById('colorPicker');
        colorPicker.addEventListener('input', (e) => {
            this.canvasManager.setColor(e.target.value);
            // Removed: document.getElementById('colorPickerSection').style.display = 'none';
        });
    }

    setupEventHandlers() {}

    // ---------------------- WebSocket Event Handlers ----------------------

    handleUserJoined(data) {
        console.log('User joined:', data);
        if (!this.currentUser && data.userId === this.wsClient.userId) {
            this.currentUser = {
                id: data.userId,
                name: data.name || `User ${data.userId.slice(0, 6)}`,
                color: this.assignColor(data.userId)
            };
        }
        this.updateUsersList();
    }

    handleUserLeft(data) {
        console.log('User left:', data);
        this.users.delete(data.userId);
        this.canvasManager.removeCursor(data.userId);
        this.updateUsersList();
    }

    handleUsersUpdated(data) {
        this.users.clear();
        if (data.users && Array.isArray(data.users)) {
            data.users.forEach(user => {
                if (user.id !== this.wsClient.userId) {
                    this.users.set(user.id, {
                        id: user.id,
                        name: user.name || `User ${user.id.slice(0, 6)}`,
                        color: this.assignColor(user.id)
                    });
                } else if (!this.currentUser) {
                    this.currentUser = {
                        id: user.id,
                        name: user.name || `User ${user.id.slice(0, 6)}`,
                        color: this.assignColor(user.id)
                    };
                }
            });
        }
        this.updateUsersList();
    }

    handleDrawingStart(data) {
        if (data.userId === this.wsClient.userId) return;
        
        const user = this.users.get(data.userId);
        if (user) {
            this.canvasManager.drawRemoteCursor(data.x, data.y, user.color, data.userId);
        }
    }

    handleDrawingUpdate(data) {
        if (data.userId === this.wsClient.userId) return;
        
        const user = this.users.get(data.userId);
        if (user && data.path && data.path.length > 0) {
            const lastPoint = data.path[data.path.length - 1];
            this.canvasManager.drawRemoteCursor(lastPoint.x, lastPoint.y, user.color, data.userId);
        }
    }

    handleDrawingEnd(data) {
        if (data.userId === this.wsClient.userId) return;
        
        const user = this.users.get(data.userId);
        if (user && data.path) {
            this.canvasManager.drawRemotePath(data.path, data.color, data.strokeWidth, data.userId);
            this.canvasManager.saveToHistory();
        }
    }

    handleCursorMove(data) {
        if (data.userId === this.wsClient.userId) return;
        
        const user = this.users.get(data.userId);
        if (user) {
            this.canvasManager.drawRemoteCursor(data.x, data.y, user.color, data.userId);
        }
    }

    handleUndo(data) {
        if (data.userId === this.wsClient.userId) return;
        this.canvasManager.undo();
    }

    handleRedo(data) {
        if (data.userId === this.wsClient.userId) return;
        this.canvasManager.redo();
    }

    handleClearCanvas(data) {
        if (data.userId === this.wsClient.userId) return;
        this.canvasManager.clear();
        this.hideEmptyState();
    }

    handleCanvasState(data) {
        if (data.imageData) {
            const imgData = new ImageData(
                new Uint8ClampedArray(data.imageData.data),
                data.imageData.width,
                data.imageData.height
            );
            this.canvasManager.ctx.putImageData(imgData, 0, 0);
            this.canvasManager.saveToHistory();
        }
    }

    handleError(error) {
        console.error('Application error:', error);
    }

    // ---------------------- User Management ----------------------

    assignColor(userId) {
        if (this.userColors.has(userId)) {
            return this.userColors.get(userId);
        }
        
        const color = this.colorPalette[this.colorIndex % this.colorPalette.length];
        this.userColors.set(userId, color);
        this.colorIndex++;
        return color;
    }

    updateUsersList() {
        const usersList = document.getElementById('usersList');
        const userCount = document.getElementById('userCount');
        
        usersList.innerHTML = '';
        
        if (this.currentUser) {
            const userElement = this.createUserElement(this.currentUser);
            usersList.appendChild(userElement);
        }
        
        this.users.forEach(user => {
            const userElement = this.createUserElement(user);
            usersList.appendChild(userElement);
        });
        
        const totalUsers = (this.currentUser ? 1 : 0) + this.users.size;
        userCount.textContent = totalUsers;
    }

    createUserElement(user) {
        const div = document.createElement('div');
        div.className = 'user-item';
        div.style.borderLeftColor = user.color;
        
        const avatar = document.createElement('div');
        avatar.className = 'user-avatar';
        avatar.style.borderColor = user.color;
        avatar.style.color = user.color;
        avatar.textContent = user.name.charAt(0).toUpperCase();
        
        const info = document.createElement('div');
        info.className = 'user-info';
        
        const name = document.createElement('div');
        name.className = 'user-name';
        name.textContent = user.name;
        
        const status = document.createElement('div');
        status.className = 'user-status';
        status.textContent = 'Drawing';
        
        info.appendChild(name);
        info.appendChild(status);
        div.appendChild(avatar);
        div.appendChild(info);
        
        return div;
    }

    hideEmptyState() {
        const emptyState = document.getElementById('emptyState');
        if (emptyState) {
            emptyState.classList.add('hidden');
        }
    }
}

// ---------------------- Initialize App ----------------------

document.addEventListener('DOMContentLoaded', () => {
    new DrawingApp();
});

