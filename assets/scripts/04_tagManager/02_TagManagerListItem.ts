import { _decorator, Component, Node, Label } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TagManagerListItem')
export class TagManagerListItem extends Component {
    @property(Label)
    lblTagName: Label = null;

    public setTagName(name: string) {
        this.lblTagName.string = name;
    }
}


