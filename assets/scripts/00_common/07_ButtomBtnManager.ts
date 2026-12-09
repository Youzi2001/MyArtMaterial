import { _decorator, Component, Node, Button, Label, Color, Event } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ButtomBtnManager')
export class ButtomBtnManager extends Component {
    @property(Node)
    page_MaterialList: Node = null;

    @property(Node)
    page_TagList: Node = null;

    // 在编辑器中，将四个页面节点拖到这里
    // 键名必须和按钮CustomEventData中填入的字符串完全一致
    @property({ type: Map, keyType: String, valueType: Node })
    public pageDict: Map<string, Node> = new Map();

    // 记录当前正在显示的页面节点
    private currentPage: Node = null;

    /**
     * 通用的页面切换函数，绑定到所有按钮的Click Events 上
     * @param customPagaName： 编辑其中 CustomEventData 填入的字符串
     */

    public swichPage(event:Event, customPageName: string) {
        const clickedNode = event.target as Node;
        const cilckedPageName = customEventData;
        const labelNode = clickedNode.getChildByName('Label');
        if (labelNode) {
            const labelComp = labelNode.getComponent(Label);
            if (labelComp) {
                labelComp.color = Color.BLACK;
                console.log("修改颜色")
            }
        }
    }



    onload() {
        this.page_MaterialList.active = true;
        this.page_TagList.active = false;
    }

}
