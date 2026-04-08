import { _decorator, Component } from 'cc';
import { FrameworkApp } from '../core/FrameworkApp';
import { UILayer } from './UIConstants';

const { ccclass } = _decorator;

const UI_CONFIG_NAME_KEY = Symbol('framework-ui-config-name');
const UI_CONFIG_LAYER_KEY = Symbol('framework-ui-config-layer');

type UIConfigTarget = {
    uiName?: string;
    layer?: UILayer;
    [UI_CONFIG_NAME_KEY]?: string;
    [UI_CONFIG_LAYER_KEY]?: UILayer;
};

export interface UIConfigData {
    uiName: string;
    layer: UILayer;
}

export function UIConfig(uiName: string, layer: UILayer) {
    return function <T extends Function>(constructor: T): T {
        const target = constructor as T & UIConfigTarget;
        target.uiName = uiName;
        target.layer = layer;
        target[UI_CONFIG_NAME_KEY] = uiName;
        target[UI_CONFIG_LAYER_KEY] = layer;
        return constructor;
    };
}

export function getUIConfig(target: UIBase | typeof UIBase | null | undefined): UIConfigData | null {
    const uiCtor = (typeof target === 'function' ? target : target?.constructor) as UIConfigTarget | undefined;
    if (!uiCtor) {
        return null;
    }

    const uiName = uiCtor[UI_CONFIG_NAME_KEY] ?? uiCtor.uiName;
    const layer = uiCtor[UI_CONFIG_LAYER_KEY] ?? uiCtor.layer;
    if (typeof uiName !== 'string' || typeof layer !== 'number') {
        return null;
    }

    return { uiName, layer };
}

@ccclass('UIBase')
export class UIBase extends Component {
    protected params: unknown = null;

    async onInit(params: unknown = null): Promise<void> {
        this.params = params;
    }

    onShow(): void {
        this.node.active = true;
    }

    onHide(): void {
        this.node.active = false;
    }

    onClose(): void {}

    closeMe(onlyHide: boolean = false): void {
        FrameworkApp.getInstance().ui?.closeUI(this.uiName, onlyHide);
    }

    get openParams(): unknown {
        return this.params;
    }

    get layer(): UILayer {
        return getUIConfig(this)?.layer ?? UILayer.Base;
    }

    get uiName(): string {
        return getUIConfig(this)?.uiName ?? this.node?.name ?? this.constructor.name;
    }
}
