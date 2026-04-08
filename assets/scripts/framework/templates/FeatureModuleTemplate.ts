import { BaseModule } from '../core/BaseModule';
import type { FrameworkApp } from '../core/FrameworkApp';
import type { TemplateFeatureStore } from './FeatureStoreTemplate';

export class TemplateFeatureModule extends BaseModule {
    constructor(app: FrameworkApp) {
        super(app);
        this.moduleName = 'TemplateFeatureModule';
    }

    initialize(): void {
        const store = this.getApp().data?.getStore<TemplateFeatureStore>('TemplateFeatureStore') ?? null;
        this.setStore(store);
    }

    increaseCounter(): number {
        const store = this.getStore<TemplateFeatureStore>();
        if (!store) {
            return 0;
        }

        store.counter += 1;
        this.getApp().data?.saveAll();
        return store.counter;
    }
}
