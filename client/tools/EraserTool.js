// ---------------------- Eraser Tool ----------------------
import BaseTool from './BaseTool.js';

export default class EraserTool extends BaseTool {
    constructor(manager) {
        super(manager);
        this.isDrawing = false;
    }

    onPointerDown(x, y, e) {
        this.isDrawing = true;
        this.manager.ctx.save();
        this.manager.ctx.globalCompositeOperation = 'destination-out';
        this.manager.ctx.beginPath();
        this.manager.ctx.moveTo(x, y);
        this.manager.ctx.lineWidth = this.manager.strokeWidth;
    }

    onPointerMove(x, y, e) {
        if (!this.isDrawing) return;
        this.manager.ctx.lineTo(x, y);
        this.manager.ctx.stroke();
        this.manager.ctx.beginPath();
        this.manager.ctx.moveTo(x, y);
    }

    onPointerUp(x, y, e) {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.manager.ctx.restore();
        this.manager.saveToHistory();
    }
}
