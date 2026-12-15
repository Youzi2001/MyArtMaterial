import { StorageManager } from './03_StorageManager';
import EventManager, { EventName } from './05_EventManager';
import { AllData, STORAGE_KEY, createDefaultData,TagData } from  './02_DataTypes';

export class DataManager {
    private static _inst: DataManager;
    public static get inst() {
        if (!this._inst) this._inst = new DataManager();
        return this._inst;
    }

    private _data: AllData;
    private readonly DEF : AllData = {
        materialList: [],
        tagList: [],
        themeList: [],
        artworkList: [],
        nextIds: { material:1, tag: 1, theme: 1, artwork: 1},
        tagRelationMap:{}
    };

    private constructor() { this._data = createDefaultData();}

    /** 启动时调用一次 */
    public init(): void {
        this.load();
        EventManager.on(EventName.MATERIAL_DATA_CHANGED, this.onDataChanged, this);
        this.rebuildTagIndex();
    }
    
    private onDataChanged(): void {
        this.rebuildTagIndex();
        this.save();
    }

    private rebuildTagIndex(): void {
        const map: Record<number, number[]> = {};
        for (const m of this._data.materialList) {
            for (const tagId of m.tags) {
                (map[tagId] ||= []).push(m.id);
            }
            (map[-1] ||= []).push(m.id);
        }
        this._data.tagRelationMap = map;
    }

    public getMaterialsByTag(tagId: number): MaterialData[] {
        const ids = new Set(this._data.tagRelationMap[tagId] || []);
        return this._data.materialList.filter(m => ids.has(m.id));
    }

    // 写操作：改完只派发广播
    public addMaterial(info: Omit<MaterialData,'id'>): MaterialData {
        const m: MaterialData = { ...info, id: this._data.nextIds.material++};
        this._data.materialList.push(m);
        EventManager.emit(EventName.MATERIAL_DATA_CHANGED);
        this.rebuildTagIndex();
        return m;
    }

    public addTag(info: Omit<TagData,'id'>): TagData {
        const t: TagData = { ...info, id: this._data.nextIds.tag++};
        this._data.tagList.push(t);
        EventManager.emit(EventName.ALLDATA_TAG_CHANGED);
        return t;
    }

    public deleteTag(tagId: number) {
        const affectedMaterialIds = this._data.tagRelationMap[tagId] || [];
        affectedMaterialIds.forEach(matId => {
            const material = this._data.materialList.find(m => m.id === matId);

            if(material) {
                material.tags = material.tags.filter(id => id !== tagId);
                EventManager.emit(EventName.MATERIAL_DATA_CHANGED,material.id);
            }
        });
        
        delete this._data.tagRelationMap[tagId];

        const index = this._data.tagList.findIndex(t => t.id === tagId);
        if(index !== -1) {
            this._data.tagList.splice(index,1);
        }
        EventManager.emit(EventName.ALLDATA_TAG_CHANGED);
        this.rebuildTagIndex();
        return;
    }

    private save(): void { StorageManager.inst.setObj(STORAGE_KEY, this._data); }

    private load(): void {
        const raw = StorageManager.inst.getObj(STORAGE_KEY,null);
        if (raw) this._data = Object.assign({}, this.DEF, raw);
    }

    public getAllMaterials(): MaterialData[] {
        return this._data.materialList;
    }

    public getTagRelationMap(): Record<number,number[]> {
        return this._data.tagRelationMap;
    }

    public getAllTags(): TagData[] {
        return this._data.tagList;
    }

    public materialChangeTag(materialId: number, tagIds:number[]){
        const m = this._data.materialList.find(m => m.id === materialId);
        m.tags = tagIds;
        this.save();
        EventManager.emit(EventName.MATERIAL_DATA_CHANGED, materialId);
    }
}


