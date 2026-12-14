import { _decorator, Component, Graphics, UITransform, Color, Size } from 'cc';
const { ccclass, property, executeInEditMode, requireComponent } = _decorator;

@ccclass('UIStyle')
@executeInEditMode(true)
@requireComponent(UITransform)
@requireComponent(Graphics)
export class UIStyle extends Component {

    @property({ tooltip: '圆角半径' })
    radius: number = 8;

    @property({ tooltip: '边框宽度，设为 0 则不画边框' })
    borderWidth: number = 1;

    @property({ tooltip: '边框颜色' })
    borderColor: Color = new Color(200, 200, 200, 255);

    @property({ tooltip: '背景颜色，alpha 为 0 则透明' })
    bgColor: Color = new Color(255, 255, 255, 255);

    private _uiTransform: UITransform = null;
    private _graphics: Graphics = null;
    private _lastSize: Size = new Size(0, 0);
    
    // 用数组记录颜色，避免调用方法
    private _lastRadius: number = -1;
    private _lastBorderWidth: number = -1;
    private _lastBorderColor: number[] = [-1, -1, -1, -1];
    private _lastBgColor: number[] = [-1, -1, -1, -1];

    onLoad() {
        this.scheduleOnce(() => {
            this._uiTransform = this.getComponent(UITransform);
            this._graphics = this.getComponent(Graphics);

            if (!this._uiTransform || !this._graphics) {
                console.warn('[UIStyle] 缺少组件');
                return;
            }

            this._lastSize = this._uiTransform.contentSize.clone();
            this.saveCurrentStyle();
            this.draw();
        }, 0);
    }

    update() {
        if (!this._uiTransform || !this._graphics) return;

        // 1. 检测尺寸变化
        const currentSize = this._uiTransform.contentSize;
        const sizeChanged = currentSize.width !== this._lastSize.width || 
                           currentSize.height !== this._lastSize.height;

        // 2. 检测样式属性变化（带空值保护）
        const styleChanged = this.radius !== this._lastRadius ||
                            this.borderWidth !== this._lastBorderWidth ||
                            !this.colorEquals(this.borderColor, this._lastBorderColor) ||
                            !this.colorEquals(this.bgColor, this._lastBgColor);

        // 3. 有变化则重绘
        if (sizeChanged || styleChanged) {
            if (sizeChanged) {
                this._lastSize = currentSize.clone();
            }
            if (styleChanged) {
                this.saveCurrentStyle();
            }
            this.draw();
        }
    }

    // 颜色对比工具方法（带空值保护）
    private colorEquals(color: Color, lastColor: number[]): boolean {
        if (!color) return lastColor[0] === -1;
        return color.r === lastColor[0] &&
               color.g === lastColor[1] &&
               color.b === lastColor[2] &&
               color.a === lastColor[3];
    }

    // 保存当前样式状态
    private saveCurrentStyle() {
        this._lastRadius = this.radius;
        this._lastBorderWidth = this.borderWidth;
        this._lastBorderColor = this.borderColor 
            ? [this.borderColor.r, this.borderColor.g, this.borderColor.b, this.borderColor.a]
            : [-1, -1, -1, -1];
        this._lastBgColor = this.bgColor
            ? [this.bgColor.r, this.bgColor.g, this.bgColor.b, this.bgColor.a]
            : [-1, -1, -1, -1];
    }

    public draw() {
        if (!this._graphics || !this._uiTransform) return;

        const { width, height } = this._uiTransform.contentSize;
        if (width <= 0 || height <= 0) return;

        const g = this._graphics;
        g.clear();

        const ax = this._uiTransform.anchorX;
        const ay = this._uiTransform.anchorY;
        const x = -width * ax;
        const y = -height * ay;

        // 画背景（带空值保护）
        if (this.bgColor && this.bgColor.a > 0) {
            g.fillColor = this.bgColor;
            g.roundRect(x, y, width, height, this.radius);
            g.fill();
        }

        // 画边框（带空值保护）
        if (this.borderWidth > 0 && this.borderColor) {
            g.lineWidth = this.borderWidth;
            g.strokeColor = this.borderColor;
            const offset = this.borderWidth / 2;
            g.roundRect(x + offset, y + offset, width - this.borderWidth, height - this.borderWidth, Math.max(0, this.radius - offset));
            g.stroke();
        }
    }

    public setStyle(options: {
        radius?: number;
        borderWidth?: number;
        borderColor?: Color;
        bgColor?: Color;
    }) {
        if (options.radius !== undefined) this.radius = options.radius;
        if (options.borderWidth !== undefined) this.borderWidth = options.borderWidth;
        if (options.borderColor !== undefined) this.borderColor = options.borderColor;
        if (options.bgColor !== undefined) this.bgColor = options.bgColor;
        this.draw();
    }
}