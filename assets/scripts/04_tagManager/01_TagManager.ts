import { _decorator, Component, Node, Prefab,instantiate } from 'cc';
import { DataManager } from '../00_common/06_DataManager';
import { TagManagerListItem } from './02_TagManagerListItem';
const { ccclass, property } = _decorator;

@ccclass('TagManager')
export class TagManager extends Component {
    @property(Node)
    tagListContent: Node = null;

    @property(Prefab)
    tagListItemPrefab: Prefab = null;

    private tagList: string[] = [];

    onLoad() {
        this.tagList = DataManager.inst.getAllTags();
        this.refreshTagListView();
    }

    private refreshTagListView() {
        this.tagListContent.removeAllChildren();

        for(let i=1; i<this.tagList.length; i++) {
            const tag = this.tagList[i];
            const tagItem = instantiate(this.tagListItemPrefab);
            if(tagItem) {
                const itemComp = tagItem.getComponent(TagManagerListItem);
                itemComp.setTagName(tag.name);
            }
            this.tagListContent.addChild(tagItem);
        }
    }

}


