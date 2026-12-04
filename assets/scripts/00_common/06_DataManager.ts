import { StorageManager } from './03_StorageManager';
import { EventName, EventManager } from './05_EventManager';

export class DataManager {
    private static _inst: DataManager;
    public static get inst() {
        if (!this._inst) this._inst = new DataManager();
        return this._inst;
    }

    private _data: AllData;
    private readonly KEY = "allData";
    private readonly DEF : AllData = {
        materialList: [],
        tagList: [],
        themeList: [],
        artworkList: [],
        nextIds: { material:1, tag: 1, theme: 1, artwork: 1},
        tagRelationMap:{}
    };

    private constructor() { this._data = { ...this.DEF };}

    /** 启动时调用一次 */
    public init(): void {
        this.load();
        EventManager.instance.on(EventName.MATERIAL_DATA_CHANGED, this.onDataChanged, this);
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
        }
        this._data.tagRelationMap = map;
    }

    public getMaterialsByTag(tagId: number): MaterialData[] {
        const ids = new Set(this._data.tagRelationMap[tagId] || []);
        return this._data.materialList.fillter(m => ids.has(m.id));
    }

    // 写操作：改完只派发广播
    public addMaterial(info: Omit<MaterialData,'id'>): MaterialData {
        const m: MaterialData = { ...info, id: this._data.nextIds.material++};
        this._data.materialList.push(m);
        EventManager.instance.emit(EventName.MATERIAL_DATA_CHANGED);
        return m;
    }

    private save(): void { StorageManager.inst.setObj(this.KEY, this._data); }

    private load(): void {
        const raw = StorageManager.inst.getObj(this.KEY,null);
        if (raw) this._data = Object.assign({}, this.DEF, raw);
    }
}


