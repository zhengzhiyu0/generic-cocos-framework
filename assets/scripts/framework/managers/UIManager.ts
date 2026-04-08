import { Camera, Canvas, director, Node, ResolutionPolicy, screen, UITransform, view } from 'cc';
import type { FrameworkApp } from '../core/FrameworkApp';
import { FrameworkEvent } from '../core/FrameworkEvent';
import type { IManager } from '../core/IManager';
import { DEFAULT_UI_LAYER_NAMES, type UIManagerOptions, UILayer } from './UIConstants';
import { getUIConfig, UIBase } from './UIBase';

export { UILayer } from './UIConstants';
export type { UIManagerOptions } from './UIConstants';

export class UIManager implements IManager {
    private readonly layers: Partial<Record<UILayer, Node>> = {};
    private readonly uiMap = new Map<string, UIBase>();
    private readonly loadingUIMap = new Set<string>();

    private uiLoad: UIBase | null = null;
    private uiTransition: UIBase | null = null;
    private uiInputBlock: UIBase | null = null;
    private resizeBound = false;

    public camera: Camera | null = null;
    public canvas: Canvas | null = null;

    constructor(
        private readonly app: FrameworkApp,
        private readonly options: UIManagerOptions = {}
    ) {}

    initialize(): void {
        this.refreshRoot();
        if (!this.resizeBound) {
            screen.on('window-resize', this.onWindowResize, this);
            this.resizeBound = true;
        }
    }

    update(_dt: number): void {}

    onDestroy(): void {
        if (this.resizeBound) {
            screen.off('window-resize', this.onWindowResize, this);
            this.resizeBound = false;
        }

        this.closeAll();
    }

    refreshRoot(): void {
        this.pruneInvalidUI();

        const uiRoot = this.findOrCreateUIRoot();
        if (!uiRoot) {
            return;
        }

        const canvasNode = this.ensureCanvasNode(uiRoot);
        this.canvas = canvasNode.getComponent(Canvas) ?? canvasNode.addComponent(Canvas);
        this.camera = uiRoot.getComponentInChildren(Camera);

        const layerNames = {
            ...DEFAULT_UI_LAYER_NAMES,
            ...(this.options.layerNames ?? {})
        };

        this.layers[UILayer.Base] = this.ensureLayerNode(canvasNode, layerNames[UILayer.Base]);
        this.layers[UILayer.Second] = this.ensureLayerNode(canvasNode, layerNames[UILayer.Second]);
        this.layers[UILayer.Tip] = this.ensureLayerNode(canvasNode, layerNames[UILayer.Tip]);
        this.layers[UILayer.Loading] = this.ensureLayerNode(canvasNode, layerNames[UILayer.Loading]);

        this.uiLoad = this.findSpecialUI(uiRoot, this.options.specialUI?.loading);
        this.uiTransition = this.findSpecialUI(uiRoot, this.options.specialUI?.transition);
        this.uiInputBlock = this.findSpecialUI(uiRoot, this.options.specialUI?.inputBlock);

        this.fixResolutionPolicy();
    }

    async openUI(uiName: string, params: unknown = null): Promise<UIBase | null> {
        this.pruneInvalidUI();

        const existingUI = this.uiMap.get(uiName);
        if (existingUI) {
            existingUI.node.active = true;
            existingUI.onShow();
            this.hideLoading();
            return existingUI;
        }

        if (this.loadingUIMap.has(uiName)) {
            return null;
        }

        const assetManager = this.app.assets;
        if (!assetManager) {
            console.error('[UIManager] AssetManager is not initialized.');
            return null;
        }

        const useLoadingMask = uiName !== this.options.specialUI?.loading;
        if (useLoadingMask) {
            this.showLoading();
        }

        this.loadingUIMap.add(uiName);
        try {
            const prefabPath = this.options.prefabPathBuilder?.(uiName) ?? `prefabs/ui/${uiName}`;
            const prefabBundle = this.options.prefabBundle ?? 'resources';
            const prefab = await assetManager.loadPrefab(prefabBundle, prefabPath);
            if (!prefab) {
                console.error(`[UIManager] Prefab not found: ${prefabBundle}/${prefabPath}`);
                return null;
            }

            const uiNode = assetManager.instantiate(prefab);
            if (!uiNode) {
                return null;
            }

            const uiBase = uiNode.getComponent(UIBase);
            if (!uiBase) {
                console.error(`[UIManager] UI component missing on prefab "${uiName}"`);
                uiNode.destroy();
                return null;
            }

            const uiConfig = getUIConfig(uiBase);
            const resolvedName = uiConfig?.uiName ?? uiName;
            const targetLayer = this.layers[uiConfig?.layer ?? uiBase.layer];
            if (!targetLayer) {
                console.error(`[UIManager] Target layer missing for "${resolvedName}"`);
                uiNode.destroy();
                return null;
            }

            uiNode.parent = targetLayer;
            uiNode.name = resolvedName;
            uiNode.setPosition(0, 0, 0);

            let uiTransform = uiNode.getComponent(UITransform);
            if (!uiTransform) {
                uiTransform = uiNode.addComponent(UITransform);
            }

            if (uiTransform.contentSize.width === 0 || uiTransform.contentSize.height === 0) {
                uiTransform.setContentSize(this.options.designWidth ?? 750, this.options.designHeight ?? 1334);
            }

            this.syncNodeLayer(uiNode, targetLayer.layer);
            uiNode.active = true;

            await uiBase.onInit(params);
            uiBase.onShow();
            this.uiMap.set(resolvedName, uiBase);
            this.app.events?.emit(FrameworkEvent.UIOpened, resolvedName, uiBase);
            return uiBase;
        } finally {
            this.loadingUIMap.delete(uiName);
            if (useLoadingMask) {
                this.hideLoading();
            }
        }
    }

    async showTip(data: unknown): Promise<UIBase | null> {
        const tipUIName = this.options.specialUI?.tip;
        if (!tipUIName) {
            console.warn('[UIManager] specialUI.tip is not configured.');
            return null;
        }

        return this.openUI(tipUIName, data);
    }

    showLoading(): void {
        if (this.uiLoad?.node?.isValid) {
            this.uiLoad.onShow();
        }
    }

    hideLoading(): void {
        if (this.uiLoad?.node?.isValid) {
            this.uiLoad.node.active = false;
        }
    }

    showInputBlock(): void {
        if (this.uiInputBlock?.node?.isValid) {
            this.uiInputBlock.node.active = true;
        }
    }

    hideInputBlock(): void {
        if (this.uiInputBlock?.node?.isValid) {
            this.uiInputBlock.node.active = false;
        }
    }

    showTransition(onReady?: () => void): void {
        if (!this.uiTransition?.node?.isValid) {
            onReady?.();
            return;
        }

        this.uiTransition.onShow();
        void this.uiTransition.onInit(onReady);
    }

    getUi<T extends UIBase = UIBase>(uiName: string): T | null {
        this.pruneInvalidUI();
        return (this.uiMap.get(uiName) as T) ?? null;
    }

    closeUI(uiName: string, onlyHide: boolean = false): void {
        this.pruneInvalidUI();

        const ui = this.uiMap.get(uiName);
        if (!ui) {
            return;
        }

        if (onlyHide) {
            ui.onHide();
            ui.node.active = false;
            return;
        }

        ui.onClose();
        ui.node.destroy();
        this.uiMap.delete(uiName);
        this.app.events?.emit(FrameworkEvent.UIClosed, uiName);
    }

    closeAll(): void {
        this.pruneInvalidUI();
        for (const uiName of [...this.uiMap.keys()]) {
            this.closeUI(uiName);
        }
    }

    closeExcept(exceptList: string[]): void {
        this.pruneInvalidUI();
        for (const uiName of [...this.uiMap.keys()]) {
            if (exceptList.indexOf(uiName) === -1) {
                this.closeUI(uiName);
            }
        }
    }

    private onWindowResize(): void {
        this.fixResolutionPolicy();
    }

    private pruneInvalidUI(): void {
        for (const [uiName, ui] of this.uiMap) {
            if (!ui?.node?.isValid) {
                this.uiMap.delete(uiName);
            }
        }
    }

    private findOrCreateUIRoot(): Node | null {
        const scene = director.getScene();
        if (!scene) {
            return null;
        }

        const uiRootName = this.options.uiRootName ?? 'UIRoot';
        let uiRoot = scene.getChildByName(uiRootName);
        if (!uiRoot && this.options.autoCreateRoot !== false) {
            uiRoot = new Node(uiRootName);
            scene.addChild(uiRoot);
        }

        return uiRoot ?? null;
    }

    private ensureCanvasNode(uiRoot: Node): Node {
        const canvasName = this.options.canvasNodeName ?? 'Canvas';
        let canvasNode = uiRoot.getChildByName(canvasName);
        if (!canvasNode) {
            canvasNode = new Node(canvasName);
            uiRoot.addChild(canvasNode);
        }

        if (!canvasNode.getComponent(UITransform)) {
            canvasNode.addComponent(UITransform);
        }

        return canvasNode;
    }

    private ensureLayerNode(parent: Node, layerName: string): Node {
        let layerNode = parent.getChildByName(layerName);
        if (!layerNode) {
            layerNode = new Node(layerName);
            parent.addChild(layerNode);
        }

        let uiTransform = layerNode.getComponent(UITransform);
        if (!uiTransform) {
            uiTransform = layerNode.addComponent(UITransform);
        }

        uiTransform.setContentSize(this.options.designWidth ?? 750, this.options.designHeight ?? 1334);
        layerNode.setPosition(0, 0, 0);
        return layerNode;
    }

    private findSpecialUI(root: Node, nodeName?: string): UIBase | null {
        if (!nodeName) {
            return null;
        }

        const targetNode = this.findNodeRecursive(root, nodeName);
        return targetNode?.getComponent(UIBase) ?? null;
    }

    private findNodeRecursive(root: Node, nodeName: string): Node | null {
        if (root.name === nodeName) {
            return root;
        }

        for (const child of root.children) {
            const found = this.findNodeRecursive(child, nodeName);
            if (found) {
                return found;
            }
        }

        return null;
    }

    private syncNodeLayer(node: Node, layer: number): void {
        node.layer = layer;
        for (const child of node.children) {
            this.syncNodeLayer(child, layer);
        }
    }

    private fixResolutionPolicy(): void {
        const visibleSize = view.getVisibleSize();
        const designWidth = this.options.designWidth ?? 750;
        const designHeight = this.options.designHeight ?? 1334;
        const designAspectRatio = designWidth / designHeight;
        const currentAspectRatio = visibleSize.width / visibleSize.height;

        if (currentAspectRatio < designAspectRatio) {
            view.setResolutionPolicy(ResolutionPolicy.FIXED_WIDTH);
        } else {
            view.setResolutionPolicy(ResolutionPolicy.FIXED_HEIGHT);
        }

        if (this.camera) {
            this.camera.orthoHeight = visibleSize.height / 2;
        }
    }
}
