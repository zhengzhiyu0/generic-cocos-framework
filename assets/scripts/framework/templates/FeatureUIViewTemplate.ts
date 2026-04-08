import { _decorator } from 'cc';
import { UIBase, UIConfig } from '../managers/UIBase';
import { UILayer } from '../managers/UIManager';

const { ccclass } = _decorator;

@ccclass('TemplateFeatureUIView')
@UIConfig('TemplateFeatureUIView', UILayer.Base)
export class TemplateFeatureUIView extends UIBase {
    async onInit(params: unknown = null): Promise<void> {
        await super.onInit(params);
    }

    onShow(): void {
        super.onShow();
    }

    onClose(): void {
        super.onClose();
    }
}
