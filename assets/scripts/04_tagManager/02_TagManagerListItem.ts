import { _decorator, Component, Node, Label, Button } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TagManagerListItem')
export class TagManagerListItem extends Component {
    @property(Label)
    lblTagName: Label = null;

    @property(Button)
    btnDeleteTag: Button = null;

    private _tagData: TagData = null;
    private _onClickCb: (data: TagData) => void = null;         // 外部回调
    

    onLoad() {
        // 绑定点击
        this.btnDeleteTag.node.on(Button.EventType.CLICK, this.onBtnDeleteTagClick, this);
    }

    onDestroy() {
        // 解绑，防止内存泄漏
        this.btnDeleteTag.node.off(Button.EventType.CLICK, this.onBtnDeleteTagClick, this);
    }


    /** 接收完整标签数据 */
    public setTagData(tagData: TagData) {
        this._tagData = tagData;
        this.setTagName(this._tagData.name);
    }


    private setTagName(name: string) {
        this.lblTagName.string = name;
    }


    /** 外部注册点击回调 */
    public setClickCallback(cb: (data:TagData) => void) {
        this._onClickCb = cb;
    }

    private onBtnDeleteTagClick() {
        if(!this._tagData) return;
        this._onClickCb?.(this._tagData);       // 把数据抛出去
    }
}


