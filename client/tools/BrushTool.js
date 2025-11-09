// ---------------------- Brush Tool ----------------------
import BaseTool from './BaseTool.js';

export default class BrushTool extends BaseTool {
    constructor(manager) {
        super(manager);
        this.isDrawing = false;
        this.lastX = null;
        this.lastY = null;
        this.points = [];
        this.style = 'round'; // options: round, soft, square, calligraphy
        this.angle = 30 * Math.PI/180; // For calligraphy
    }

    setStyle(style) {
        this.style = style;
    }

    onPointerDown(x, y, e) {
        this.isDrawing = true;
        this.points = [{x, y}];
        this.manager.ctx.save();
        this.applyStyle();
        this.manager.ctx.beginPath();
        this.manager.ctx.moveTo(x, y);
        this.manager.ctx.strokeStyle = this.manager.currentColor;
        this.manager.ctx.lineWidth = this.manager.strokeWidth;
    }

    onPointerMove(x, y, e) {
        if (!this.isDrawing) return;
        this.points.push({x, y});
        this.manager.ctx.lineTo(x, y);
        this.manager.ctx.stroke();
        this.manager.ctx.beginPath();
        this.manager.ctx.moveTo(x, y);
    }

    onPointerUp(x, y, e) {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.manager.ctx.restore();
        this.manager.ctx.closePath();
        this.manager.saveToHistory();
    }

    applyStyle() {
        const ctx = this.manager.ctx;
        switch(this.style) {
            case 'square':
                ctx.lineCap = ctx.lineJoin = 'butt';
                break;
            case 'soft':
                ctx.lineCap = ctx.lineJoin = 'round';
                ctx.shadowColor = this.manager.currentColor;
                ctx.shadowBlur = this.manager.strokeWidth;
                break;
            case 'calligraphy':
                ctx.lineCap = ctx.lineJoin = 'butt';
                ctx.setLineDash([0]);
                ctx.save();
                ctx.transform(Math.cos(this.angle), Math.sin(this.angle), -Math.sin(this.angle), Math.cos(this.angle), 0, 0);
                break;
            default:
                ctx.lineCap = ctx.lineJoin = 'round';
                ctx.shadowBlur = 0;
                ctx.setLineDash([0]);
        }
    }
    // Add option to preview style (for UI menu)
}
