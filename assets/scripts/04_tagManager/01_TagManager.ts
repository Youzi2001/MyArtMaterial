import { _decorator, Component, Node, Prefab,instantiate } from 'cc';
import { DataManager } from '../00_common/06_DataManager';
import { TagManagerListItem } from './02_TagManagerListItem';
import { DeletaTagDialog } from './04_DeletaTagDialog';
import EventManager, { EventName } from '../00_common/05_EventManager';
const { ccclass, property } = _decorator;

@ccclass('TagManager')
export class TagManager extends Component {
    @property(Node)
    tagListContent: Node = null;

    @property(Prefab)
    tagListItemPrefab: Prefab = null;

    @property(Node)
    tagDeleteDialogNode: Node = null;

    private tagList: TagData[] = [];
    private _onDataChangedCallback: Function = null;

    onEnable() {
        // 注册监听
        // 使用箭头函数或 bind 确保 this 指向当前组件实例
        this._onDataChangedCallback = (data: any) => {
            this.handleDataUpdata(data);
        };
        EventManager.on(EventName.ALLDATA_TAG_CHANGED, this._onDataChangedCallback, this);
    }

    onDisable() {
        // 取消监听，防止内存泄漏
        if(this._onDataChangedCallback) {
            EventManager.off(EventName.ALLDATA_TAG_CHANGED, this._onDataChangedCallback, this);
        }
    }

    private handleDataUpdata(data: any) {
        this.refreshTagListView();   
    }

    onLoad() {
        this.tagList = DataManager.inst.getAllTags();
        this.tagDeleteDialogNode.active = false;
        this.refreshTagListView();
    }

    private refreshTagListView() {
        this.tagListContent.removeAllChildren();

        for(let i=1; i<this.tagList.length; i++) {
            const tag = this.tagList[i];
            const tagItem = instantiate(this.tagListItemPrefab);
            if(tagItem) {
                const itemComp = tagItem.getComponent(TagManagerListItem);
                itemComp.setTagData(tag);
                itemComp.setClickCallback(this.openTagDeleteDialog.bind(this));
            }
            this.tagListContent.addChild(tagItem);
        }
    }

    private openTagDeleteDialog(data: TagData) {
        this.tagDeleteDialogNode.active = true;
        const dialogComp = this.tagDeleteDialogNode.getComponent(DeletaTagDialog);
        dialogComp.setTagData(data);
    }

}


