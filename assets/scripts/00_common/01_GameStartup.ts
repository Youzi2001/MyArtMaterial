import { _decorator, Component } from 'cc';
import { StorageManager } from './03_StorageManager';
import { AllData, STORAGE_KEY, createDefaultData, TagData } from './02_DataTypes';
import { DataManager } from './06_DataManager';
const { ccclass } = _decorator;

@ccclass('GameStartup')
export class GameStartup extends Component {
    protected onLoad(): void {
        
        console.log('————脚本已开始执行————');

        // 只在本地没数据时写入测试数据（避免每次启动都覆盖）
        this.initTestDataIfEmpty();

        // 初始化DataManager，从本地把数据读取进内存
        DataManager.inst.init();
        
        // 验证是否读到数据
        console.log('当前素材数据：',DataManager.inst.getAllMaterials());
        console.log('当前标签反向列表',DataManager.inst.getTagRelationMap());
    }

    private initTestDataIfEmpty(): void {
        // const existing = StorageManager.inst.getObj(STORAGE_KEY,null);
        // if (existing) {
        //     console.log('本地已有数据，跳过测试数据写入');
        //     return;
        // }


        const testData: AllData = createDefaultData();
        testData.tagList = [
                { id:-1, name:'全部'},
                { id:1, name:'风景'},
                { id:2, name:'人物'},
                { id:3, name:'建筑'}
            ];
        testData.nextIds.tag = 4;

        testData.materialList = [
            { id:1, fileName: 'textures/bag/spriteFrame',width:579, height: 562,tags:[1,2]},
            { id:2, fileName: 'textures/default_material/spriteFrame',width:1590, height: 468,tags:[]}
        ];
        testData.nextIds.material = 3;
        
        StorageManager.inst.setObj(STORAGE_KEY, testData);
        console.log('测试数据已写入本地');
    }
}


