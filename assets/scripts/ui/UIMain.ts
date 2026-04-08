import { _decorator } from 'cc';
import { UIBase, UIConfig } from '../framework/managers/UIBase';
import { UILayer } from '../framework/managers/UIManager';

const { ccclass } = _decorator;

@ccclass('UIMain')
@UIConfig('UIMain', UILayer.Base)
export class UIMain extends UIBase {
    async onInit(params: unknown): Promise<void> {
        await super.onInit(params);
        console.log('UIMain params:', params);
    }
}