// ---------------------- Tool Base Class ----------------------

export default class BaseTool {
    constructor(manager) {
        this.manager = manager; // reference to CanvasManager
    }
    onPointerDown(x, y, e) {}
    onPointerMove(x, y, e) {}
    onPointerUp(x, y, e) {}
    onDraw(ctx) {}
    cursor() { return 'crosshair'; }
}
