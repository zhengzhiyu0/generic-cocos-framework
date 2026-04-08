import { BaseDataStore, RegisterDataStore } from '../managers/DataManager';

@RegisterDataStore('TemplateFeatureStore')
export class TemplateFeatureStore extends BaseDataStore {
    public counter = 0;
    public unlocked = false;

    InitData(): void {
        this.counter = 0;
        this.unlocked = false;
    }
}
