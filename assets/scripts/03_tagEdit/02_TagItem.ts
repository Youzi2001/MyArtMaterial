/**
 * 通过4个可配置维度，设置标签状态
 * 1、尺寸档位（大、小）：整体尺寸、字号
 * 2、边框：有无
 * 3、选中态（选中、未选中）：颜色（背景、边框、文字）
 * 4、关闭按钮（显示、隐藏）
 * 
 * size: LARGE\SMALL
 * selected: false\true
 * showBorder: true\false
 * showClose: true\false
 * 
 * 直接把不同页面的样式固定
 */

/** 单个标签样式预设 */
interface TagColors {
    bg: Color;
    border: Color;
    text: Color;
}

export interface TagStylePreset {
    fontSize: number;           // 字号
    paddingH: number;           // 左右内边距
    paddingV: number;           // 上下内边距
    radius: number;             // 圆角
    showBorder: boolean;        // 该页面是否有边框
    borderWidth: number;        // 边框线宽（showBorder 为 false 时忽略）
    closeBtnWidth: number;      // 关闭按钮占位宽（showClose时才计入）
    selected: TagColors;        // 选中态配色
    unselected: TagColors;      // 未选中态配色
}

/** 样式名：按页面/用途命名 */
export enum TagStyleKey {
    /** 1、标签编辑页 * 全部候选标签（点击切换选中） */
    EditAll = 'EditAll',
    /** 2、标签编辑页 * 已选标签（点击移除） */
    EditChosen = 'EditChosen',
    /** 3、素材详情页 * 绑定标签展示（只读） */
    DetailBind = 'DetailBind',
    /** 4、素材列表页 * 筛选标签（点击切换选中） */
    ListFilter = 'ListFilter',
}

/** 样式预设配置 */
export const TAG_STYLE_MAP: Record<TagStyleKey, TagStylePreset> = {
    [TagStyleKey.EditAll]: {
        fontSize: 22, paddingH: 20, paddingV: 6, radius: 6,
        showBorder: true, borderWidth: 3, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.EditChosen]:{
        fontSize: 22, paddingH: 16, paddingV: 6, radius: 6,
        showBorder: true, borderWidth: 3, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.DetailBind]:{
        fontSize: 18, paddingH: 10, paddingV: 2, radius: 4,
        showBorder: true, borderWidth: 2, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.ListFilter]:{
        fontSize: 20, paddingH: 18, paddingV: 4, radius: 16,
        showBorder: true, borderWidth: 4, closeBtnWidth: 24,
        selected: { bg:'#FAEDE6', border:'#EBD3C5', text:'#9C451F' },
        unselected: { bg: '#ffffff', border:'#e4e1d9', text:'#7d7d83' },
    },
}

export interface TagConfig {
    styleKey?: TagStyleKey;     // 选哪套固定样式，默认EditAll
    selected?: boolean;
    showClose?: boolean;
}



import { _decorator, Component, Layout, Widget, Node, Label, Button, Graphics, UITransform, Color } from 'cc';
const { ccclass, property } = _decorator;

// 如果项目里已有这两个类型定义，删掉下面两行
type tagClickback = (item: TagItem) => void;
type btnClickback = (item: TagItem) => void;

@ccclass('TagItem')
export class TagItem extends Component {
    @property(Label)
    lblTag: Label = null;

    @property(Button)
    btnClose: Button = null;

    @property(Label)
    lblClose: Label = null;

    @property(Graphics)
    graphics: Graphics = null;

    private selected: boolean = false;
    private showClose: boolean = false;
    public text: string = '';
    public id: number = -1;
    private _style: TagStylePreset = null;

    private _clickCallback: tagClickback = null;
    private btnCloseClickCallback: btnClickback = null;

    public setClickCallback(cb: tagClickback) {
        this._clickCallback = cb;
    }

    public setBtnCloseClickCallback(cb: btnClickback) {
        this.btnCloseClickCallback = cb;
    }

    public setTag(id: number, text: string, config?: TagConfig) {
        this._style = TAG_STYLE_MAP[config?.styleKey ?? TagStyleKey.EditAll];
        this.selected = config?.selected ?? false;
        this.showClose = config?.showClose ?? false;
        this.id = id;
        this.text = text;

        this.setClosebtn(this.showClose);
        this.lblTag.string = text;
        this.applySizeStyle();
        this.applyColor();

        const labelUI = this.lblTag.getComponent(UITransform)!;
        const { w, h } = this.measure(labelUI);
        this.node.getComponent(UITransform)!.setContentSize(w, h);

        this.resetInnerNodes(w, h);
        this.redraw();
        this.refreshParentLayout();
    }

    private resetInnerNodes(w: number, h: number) {
        this.node.getComponent(UITransform)!.setAnchorPoint(0.5, 0.5);

        const lblUI = this.lblTag.node.getComponent(UITransform)!;
        lblUI.setAnchorPoint(0.5, 0.5);
        const closeW = this.showClose ? this._style.closeBtnWidth : 0;
        this.lblTag.node.setPosition(-closeW / 2, 0, 0);

        const gUI = this.graphics.node.getComponent(UITransform)!;
        gUI.setAnchorPoint(0.5, 0.5);
        gUI.setContentSize(w, h);
        this.graphics.node.setPosition(0, 0, 0);
    }

    private refreshParentLayout() {
        const parent = this.node.parent;
        if (!parent) return;
        const layout = parent.getComponent(Layout);
        if (layout) {
            (layout as any)._childrenDirty = true;
            layout.updateLayout(true);
        }
        const widget = parent.getComponent(Widget);
        if (widget) widget.updateAlignment();
    }

    private toColor(hex: string): Color {
        return new Color().fromHEX(hex);
    }

    private applyColor() {
        const c = this.selected ? this._style.selected : this._style.unselected;
        this.lblTag.color = this.toColor(c.text);
        if (this.lblClose) this.lblClose.color = this.toColor(c.text);
    }

    private redraw() {
        const s = this._style;
        const labelUI = this.lblTag.getComponent(UITransform)!;
        const { w, h } = this.measure(labelUI);
        const c = this.selected ? s.selected : s.unselected;
        const g = this.graphics;

        const gUI = this.graphics.node.getComponent(UITransform)!;
        gUI.setContentSize(w, h);

        g.clear();

        const x = -w * gUI.anchorX;
        const y = -h * gUI.anchorY;

        g.fillColor = this.toColor(c.bg);
        g.roundRect(x, y, w, h, s.radius);
        g.fill();

        if (s.showBorder) {
            g.lineWidth = s.borderWidth;
            g.strokeColor = this.toColor(c.border);
            g.roundRect(x, y, w, h, s.radius);
            g.stroke();
        }
    }

    private measure(labelUI: UITransform): { w: number, h: number } {
        const s = this._style;
        const closeW = this.showClose ? s.closeBtnWidth : 0;
        const textH = this.lblTag.lineHeight;

        return {
            w: labelUI.width + s.paddingH * 2 + closeW,
            h: textH + s.paddingV * 2,
        }
    }

    public setSelected(selected: boolean) {
        this.selected = selected;
        this.applyColor();
        this.redraw();
    }

    private setClosebtn(showClose: boolean) {
        this.showClose = showClose;
        if (this.btnClose) this.btnClose.node.active = showClose;
    }

    private applySizeStyle() {
        this.lblTag.overflow = Label.Overflow.NONE;
        this.lblTag.fontSize = this._style.fontSize;
        this.lblTag.lineHeight = this._style.fontSize + 10;
        this.lblTag.horizontalAlign = Label.HorizontalAlign.CENTER;
        this.lblTag.verticalAlign = Label.VerticalAlign.CENTER;
        this.lblTag.updateRenderData(true);
    }

    onLoad() {
        this.lblTag.node.on(Node.EventType.TOUCH_END, this.onClickSelf, this);
        if (this.btnClose) {
            this.btnClose.node.on(Node.EventType.TOUCH_END, this.onClickBtnClose, this);
        }
    }

    onEnable() {
        this.scheduleOnce(() => this.refreshParentLayout(), 0);
    }

    private onClickSelf() {
        if (this._clickCallback) this._clickCallback(this);
    }

    private onClickBtnClose() {
        if (this.btnCloseClickCallback) this.btnCloseClickCallback(this);
    }
}