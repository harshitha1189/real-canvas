// ---------------------- Rectangle Tool ----------------------
import BaseTool from './BaseTool.js';

export default class RectangleTool extends BaseTool {
    constructor(manager) {
        super(manager);
        this.isDrawing = false;
        this.start = null;
        this.end = null;
        this.preview = null;
    }
    onPointerDown(x, y, e) {
        this.isDrawing = true;
        this.start = { x, y };
        this.end = { x, y };
        this.preview = true;
    }
    onPointerMove(x, y, e) {
        if (!this.isDrawing) return;
        this.end = { x, y };
        this.manager.redraw();
        this.onDraw(this.manager.ctx);
    }
    onPointerUp(x, y, e) {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.end = { x, y };
        // Actually draw final rectangle and save to history
        this.manager.ctx.strokeStyle = this.manager.currentColor;
        this.manager.ctx.lineWidth = this.manager.strokeWidth;
        this.onDraw(this.manager.ctx);
        this.manager.saveToHistory();
        this.preview = false;
    }
    onDraw(ctx) {
        if (!this.start || !this.end) return;
        ctx.save();
        ctx.strokeStyle = this.manager.currentColor;
        ctx.lineWidth = this.manager.strokeWidth;
        if (this.preview) ctx.setLineDash([6, 3]);
        ctx.beginPath();
        ctx.rect(
            this.start.x,
            this.start.y,
            this.end.x - this.start.x,
            this.end.y - this.start.y
        );
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }
}
