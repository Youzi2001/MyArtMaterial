import { _decorator, Component, Node, EditBox, Label } from 'cc';
import { DataManager } from '../00_common/06_DataManager';
const { ccclass, property } = _decorator;

@ccclass('NewTagDialog')
export class NewTagDialog extends Component {

    @property(EditBox)
    editTagName: EditBox = null;

    @property(EditBox)
    editDesc: EditBox = null;

    @property(Label)
    lblError: Label = null;

    private resetInput() {
        this.editTagName.string = "";
        this.editDesc.string = "";
        this.lblError.string = "";
    }

    private closeDialog() {
        this.resetInput();
        this.node.active = false;
    }

    private openDialog() {
        this.resetInput();
        this.node.active = true;
    }

    public onBtnCloseClick(){
        this.closeDialog();
    }

    public onBtnAddTag() {
        this.openDialog();
    }

    public onBtnCreateClick() {
        const currentText = this.editTagName.string.trim();
        this.lblError.string = "";

        if(!currentText) {
            this.lblError.string = "标签名称不能为空！";
            return;
        }

        const allTagList = DataManager.inst.getAllTags();
        if(allTagList.find(t => t.name === currentText)) {
            this.lblError.string = "当前标签名称已存在，请重新输入！";
            return;
        }

        const newTag : TagData = {
            name: currentText
        };

        const addedTag = DataManager.inst.addTag(newTag);
        this.closeDialog();
    }
}


