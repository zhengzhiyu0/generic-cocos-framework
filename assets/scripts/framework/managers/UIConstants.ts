export enum UILayer {
    Base = 0,
    Second = 1,
    Tip = 2,
    Loading = 3
}

export type UILayerNameMap = Record<UILayer, string>;

export const DEFAULT_UI_LAYER_NAMES: UILayerNameMap = {
    [UILayer.Base]: 'layerBase',
    [UILayer.Second]: 'layerSecond',
    [UILayer.Tip]: 'layerTip',
    [UILayer.Loading]: 'layerLoading'
};

export interface UIManagerOptions {
    uiRootName?: string;
    canvasNodeName?: string;
    layerNames?: Partial<UILayerNameMap>;
    prefabBundle?: string;
    prefabPathBuilder?: (uiName: string) => string;
    designWidth?: number;
    designHeight?: number;
    autoCreateRoot?: boolean;
    specialUI?: {
        loading?: string;
        transition?: string;
        inputBlock?: string;
        tip?: string;
    };
}
