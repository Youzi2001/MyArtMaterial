import { _decorator, Component, Node, Button, Label, Color, Event } from 'cc';
const { ccclass, property } = _decorator;

// 定义按钮状态配置类
@ccclass('ButtonConfig')
export class ButtonConfig {
    @property({type: Node, displayName:"按钮组件"})
    buttonNode: Node = null;

    @property({type: Node, displayName:"目标页面节点"})
    targetPageNode: Node = null;
}


@ccclass('ButtomBtnManager')
export class ButtomBtnManager extends Component {
    @property({type: [ButtonConfig], displayName:"按钮与页面映射列表"})
    public buttonConfigs: ButtonConfig[] = [];

    // 记录当前正在显示的页面节点
    private currentPageNode: Node = null;

    onLoad() {
        // 核心：在初始化时，遍历数组，为每个按钮动态绑定点击事件
        for (let config of this.buttonConfigs) {
            if (config.buttonNode) {
                // 使用箭头函数（闭包），确保点击的时候能准确拿到当前循环的config
                config.buttonNode.on(Button.EventType.CLICK, () => {
                    this.switchPage(config);
                },this);
            }
            if (config.targetPageNode) {
                config.targetPageNode.active = false;
            }
        }

        // 设置初始显示的页面
        const firstConfig = this.buttonConfigs[0];
        if (firstConfig?.targetPageNode) {
            firstConfig.targetPageNode.active = true;
            this.currentPageNode = firstConfig.targetPageNode;
            this.refreshButtonStates(firstConfig);
        }
    }

    public switchPage(targetConfig: ButtonConfig) {
        // 如果点击的就是当前页面，不做处理
        if (this.currentPageNode === targetConfig.targetPageNode) return;

        // 1.隐藏当前页面
        if (this.currentPageNode) {
            this.currentPageNode.active = false;
        }

        // 2.显示目标页面，并且更新当前页面记录
        targetConfig.targetPageNode.active = true;
        this.currentPageNode = targetConfig.targetPageNode;

        // 3.同意刷新所有按钮的视觉状态
        this.refreshButtonStates(targetConfig);
    }

    private refreshButtonStates(activeConfig: ButtonConfig) {
        for (let config of this.buttonConfigs) {
            const isSelected = (config === activeConfig); // 判断是不是当前点击的这个
            const labelNode = config.buttonNode.getChildByName('Label');
            const labelComp =labelNode.getComponent(Label);
            if (labelComp) {
                if (isSelected) {
                   labelComp.color = Color.BLACK; // 选中态
                } else {
                    labelComp.color = Color.GRAY; // 普通态
                }
            }
        }
    }


}
