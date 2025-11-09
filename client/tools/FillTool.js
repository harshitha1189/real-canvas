// ---------------------- Fill Tool ----------------------
import BaseTool from './BaseTool.js';

export default class FillTool extends BaseTool {
    onPointerDown(x, y, e) {
        // Get image data for flood fill
        const ctx = this.manager.ctx;
        const { width, height } = ctx.canvas;
        const imgData = ctx.getImageData(0, 0, width, height);
        const d = imgData.data;
        const pxIdx = (Math.floor(y) * width + Math.floor(x)) * 4;
        const target = d.slice(pxIdx, pxIdx + 4);
        const fill = this.hexToRgba(this.manager.currentColor);

        if (this.colorsMatch(target, fill)) return;
        const stack = [[Math.floor(x), Math.floor(y)]];

        while (stack.length) {
            let [cx, cy] = stack.pop();
            let idx = (cy * width + cx) * 4;
            // Continue left until edge or color mismatch
            while (cx >= 0 && this.colorsMatch(d.slice(idx, idx+4), target)) {
                idx -= 4; cx--;
            }
            idx += 4; cx++;
            let spanUp = false, spanDown = false;
            while (cx < width && this.colorsMatch(d.slice(idx, idx+4), target)) {
                d[idx] = fill[0]; d[idx+1] = fill[1]; d[idx+2] = fill[2]; d[idx+3] = fill[3];
                if (cy > 0) {
                    const upIdx = idx - width * 4;
                    if (!spanUp && this.colorsMatch(d.slice(upIdx, upIdx+4), target)) {
                        stack.push([cx, cy-1]); spanUp = true;
                    } else if (spanUp && !this.colorsMatch(d.slice(upIdx, upIdx+4), target)) {
                        spanUp = false;
                    }
                }
                if (cy < height-1) {
                    const dIdx = idx + width * 4;
                    if (!spanDown && this.colorsMatch(d.slice(dIdx, dIdx+4), target)) {
                        stack.push([cx, cy+1]); spanDown = true;
                    } else if (spanDown && !this.colorsMatch(d.slice(dIdx, dIdx+4), target)) {
                        spanDown = false;
                    }
                }
                idx += 4; cx++;
            }
        }
        ctx.putImageData(imgData, 0, 0);
        this.manager.saveToHistory();
    }
    onPointerMove() {}
    onPointerUp() {}

    hexToRgba(hex) {
        // supports #RRGGBB and #RGB
        let c = hex.replace('#', '');
        if (c.length === 3) c = c.split('').map(x => x+x).join('');
        const num = parseInt(c, 16);
        return [num>>16&255, num>>8&255, num&255, 255];
    }
    colorsMatch(a, b) {
        return a[0]===b[0] && a[1]===b[1] && a[2]===b[2] && (a[3]??255)===(b[3]??255);
    }
}
