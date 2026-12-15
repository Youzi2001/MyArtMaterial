import { _decorator, Component, Node, Label } from 'cc';
import { DataManager } from '../00_common/06_DataManager';
const { ccclass, property } = _decorator;

@ccclass('DeletaTagDialog')
export class DeletaTagDialog extends Component {
    @property(Label)
    lblTagName: Label = null;

    @property(Label)
    lblMaterialNumber: Label = null;

    private _currentTag: TagData = '';


    private closeDialog() {
        this.node.active = false;
    }

    private openDialog() {
        this.node.active = true;
    }

    public onBtnCloseClick(){
        this.closeDialog();
    }

    public onBtnConfirmClick() {
        DataManager.inst.deleteTag(this._currentTag.id);
        this.closeDialog();
    }

    private setTagData(tagData: TagData) {
        console.log("设置标签数据",tagData);
        this._currentTag = tagData;
        this.setBlbText();
    }

    private setBlbText() {
        this.lblTagName.string = this._currentTag.name;
        this.lblMaterialNumber.string = DataManager.inst.getMaterialsByTag(this._currentTag.id).length;
    }

}


