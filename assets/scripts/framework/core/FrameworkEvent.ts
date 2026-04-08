export class FrameworkEvent {
    static readonly AppManagersReady = 'framework:app-managers-ready';
    static readonly AppModulesReady = 'framework:app-modules-ready';
    static readonly SceneWillChange = 'framework:scene-will-change';
    static readonly SceneChanged = 'framework:scene-changed';
    static readonly UIOpened = 'framework:ui-opened';
    static readonly UIClosed = 'framework:ui-closed';
    static readonly InputTap = 'framework:input-tap';
    static readonly ConfigLoaded = 'framework:config-loaded';
}
