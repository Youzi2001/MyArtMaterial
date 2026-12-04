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
        fontSize: 22, paddingH: 24, paddingV: 10, radius: 6,
        showBorder: true, borderWidth: 3, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.EditChosen]:{
        fontSize: 22, paddingH: 24, paddingV: 10, radius: 6,
        showBorder: true, borderWidth: 3, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.DetailBind]:{
        fontSize: 18, paddingH: 24, paddingV: 10, radius: 6,
        showBorder: true, borderWidth: 2, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
    [TagStyleKey.ListFilter]:{
        fontSize: 18, paddingH: 24, paddingV: 10, radius: 6,
        showBorder: false, borderWidth: 2, closeBtnWidth: 24,
        selected: { bg:'#DCF0FF', border:'#3296FF', text:'#3296FF' },
        unselected: { bg: '#FFFFFF', border:'#C8C8C8', text:'#000000' },
    },
}

export interface TagConfig {
    styleKey?: TagStyleKey;     // 选哪套固定样式，默认EditAll
    selected?: boolean;
    showClose?: boolean;
}



//==================================== 主脚本 ===================================
import { _decorator, Component, Node, Label, Button, Graphics, UITransform, Color, Sprite, UI } from 'cc';
const { ccclass, property } = _decorator;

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

    private tagStyleKey: TagStyleKey = TagStyleKey.EditAll;

    private _clickCallback: tagClickback = null;
    private btnCloseClickCallback: btnClickback = null;
    private tagClickback: (path: string) => void = null;     // 定义点击回调
    private btnClickback: (path: string) => void = null;

    //=================== 注入方法 =====================
    public setClickCallback(cb: tagClickback) {
        this._clickCallback = cb;
    }

    public setBtnCloseClickCallback(cb: btnClickback) {
        this.btnCloseClickCallback = cb;
    }

    /**
     * 对外统一接口：一次配置所有状态
     */
    public setTag(id:number, text: string, config?: TagConfig) {
        this._style = TAG_STYLE_MAP[config?.styleKey ?? TagStyleKey.EditAll];
        this.selected = config?.selected ?? false;
        this.showClose = config?.showClose ?? false;
        this.id = id;

        this.setClosebtn(this.showClose);
        this.text = text;
        this.lblTag.string = text;
        this.lblTag.updateRenderData(true);     // 先让 Label 按新字号重算宽高

        this.applySizeStyle();
        this.applyColor();

        const labelUI = this.lblTag.node.getComponent(UITransform)!;
        const { w, h } = this.measure(labelUI);
        this.node.getComponent(UITransform)!.setContentSize(w,h);

        this.scheduleOnce(() => this.redraw());
    }

    private toColor(hex: string): Color {
        return new Color().fromHEX(hex);
    }

    /** 应用选中/未选中颜色 */
    private applyColor() {
        const colors = this.selected ? this._style.selected : this._style.unselected;

        // 文字色
        this.lblTag.color = this.toColor(c.text);
        this.lblClose.color = this.toColor(c.text);
    }

    /** 重绘背景+边框 */
    private redraw() {
        const s = this._style;
        const labelUI = this.lblTag.getComponent(UITransform)!;
        const { w, h } = this.measure(labelUI);
        const c = this.selected ? s.selected : s.unselected;
        const g = this.graphics;
        g.clear();

        //1.背景填充
        g.fillColor = this.toColor(c.bg);
        g.roundRect(Math.round(-w/2), Math.round(-h/2), w, h, s.radius);
        g.fill();

        //2.边框
        if (s.showBorder) {
            g.lineWidth = s.borderWidth;
            g.strokeColor = this.toColor(c.border);
            g.roundRect(Math.round(-w/2), Math.round(-h/2), w, h, s.radius);
            g.stroke();
        }
    }

    private measure(labelUI: UITransform): { w: number, h: number } {
        const s = this._style;
        const closeW = this.showClose ? s.closeBtnWidth : 0;
        return {
            w: labelUI.width + s.paddingH * 2 + closeW,
            h: labelUI.height + s.paddingV * 2,
        }
    }


    /** 只切选中态（列表页点击切换时用，最快） */
    public setSelected(selected: boolean) {
        this.selected = selected;
        this.applyColor();
        this.redraw();
    }

    private setClosebtn(showClose: boolean) {
        this.showClose = showClose;
        this.btnClose.node.active = this.showClose;
    }

    /** 应用尺寸档位 */
    private applySizeStyle() {
        const style = TAG_STYLE_MAP[this.size];
        this.lblTag.fontSize = style.fontSize;

        // 强制刷新 Label 的 UITransform 尺寸
        this.lblTag.updateRenderData(true);     // true = 强制重算
    }






    onLoad() {
        this.lblTag.node.on(Node.EventType.TOUCH_END,this.onClickSelf,this);
        this.btnClose.node.on(Node.EventType.TOUCH_END,this.onClickBtnClose,this);
    }

    private onClickSelf() {
        if (this._clickCallback) {
            this._clickCallback(this);
        }
    }

    private onClickBtnClose() {
        if (this.btnCloseClickCallback) {
            this.btnCloseClickCallback(this);
        }
    }
}


