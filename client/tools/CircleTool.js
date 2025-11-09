// ---------------------- Circle Tool ----------------------
import BaseTool from './BaseTool.js';

export default class CircleTool extends BaseTool {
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
        // Actually draw final ellipse and save to history
        this.onDraw(this.manager.ctx);
        this.manager.saveToHistory();
        this.preview = false;
    }
    onDraw(ctx) {
        if (!this.start || !this.end) return;
        const x0 = this.start.x, x1 = this.end.x, y0 = this.start.y, y1 = this.end.y;
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        const rx = Math.abs(x1 - x0) / 2;
        const ry = Math.abs(y1 - y0) / 2;
        ctx.save();
        ctx.strokeStyle = this.manager.currentColor;
        ctx.lineWidth = this.manager.strokeWidth;
        if (this.preview) ctx.setLineDash([6, 3]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }
}
