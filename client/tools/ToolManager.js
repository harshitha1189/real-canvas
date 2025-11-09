// ---------------------- Tool Manager ----------------------
import BrushTool from './BrushTool.js';
import EraserTool from './EraserTool.js';
import RectangleTool from './RectangleTool.js';
import CircleTool from './CircleTool.js';
import FillTool from './FillTool.js';

export default class ToolManager {
    constructor(canvasManager) {
        this.manager = canvasManager;
        this.tools = {
            brush: new BrushTool(canvasManager),
            eraser: new EraserTool(canvasManager),
            rectangle: new RectangleTool(canvasManager),
            circle: new CircleTool(canvasManager),
            fill: new FillTool(canvasManager),
            color: null // color picker logic handled outside
        };
        this.activeTool = this.tools.brush;
    }
    setActiveTool(toolName) {
        if (toolName === 'color') {
            // Color picker is handled by UI directly
            this.activeTool = null;
            return;
        }
        this.activeTool = this.tools[toolName] || this.tools.brush;
    }
    onPointerDown(x, y, e) {
        if (this.activeTool && this.activeTool.onPointerDown) {
            this.activeTool.onPointerDown(x, y, e);
        }
    }
    onPointerMove(x, y, e) {
        if (this.activeTool && this.activeTool.onPointerMove) {
            this.activeTool.onPointerMove(x, y, e);
        }
    }
    onPointerUp(x, y, e) {
        if (this.activeTool && this.activeTool.onPointerUp) {
            this.activeTool.onPointerUp(x, y, e);
        }
    }
    onDraw(ctx) {
        if (this.activeTool && this.activeTool.onDraw) {
            this.activeTool.onDraw(ctx);
        }
    }
    notifySettingChange() {
        // For tools to update stroke/color if needed
        if (this.activeTool && this.activeTool.onSettingChange) {
            this.activeTool.onSettingChange();
        }
    }
}
