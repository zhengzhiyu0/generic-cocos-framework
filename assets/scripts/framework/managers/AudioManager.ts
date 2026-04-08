import { AudioClip, AudioSource, clamp01, director, Node } from 'cc';
import type { FrameworkApp } from '../core/FrameworkApp';
import type { IManager } from '../core/IManager';

export interface AudioManagerOptions {
    bundle?: string;
    rootPath?: string;
    persistNodeName?: string;
    musicVolume?: number;
    sfxVolume?: number;
    musicEnabled?: boolean;
    sfxEnabled?: boolean;
    cooldownMs?: number;
    musicPathBuilder?: (name: string, rootPath: string) => string;
    sfxPathBuilder?: (name: string, rootPath: string) => string;
}

export class AudioManager implements IManager {
    private audioNode: Node | null = null;
    private sfxSource: AudioSource | null = null;
    private musicSource: AudioSource | null = null;
    private currentMusicName = '';
    private musicEnabled: boolean;
    private sfxEnabled: boolean;
    private readonly cooldownMap = new Map<string, number>();

    constructor(
        private readonly app: FrameworkApp,
        private readonly options: AudioManagerOptions = {}
    ) {
        this.musicEnabled = options.musicEnabled ?? true;
        this.sfxEnabled = options.sfxEnabled ?? true;
    }

    initialize(): void {
        this.audioNode = new Node(this.options.persistNodeName ?? 'FrameworkAudio');
        this.sfxSource = this.audioNode.addComponent(AudioSource);
        this.musicSource = this.audioNode.addComponent(AudioSource);
        this.musicSource.loop = true;
        this.sfxSource.playOnAwake = false;
        this.musicSource.playOnAwake = false;
        this.applyVolumes();
        director.addPersistRootNode(this.audioNode);
    }

    update(_dt: number): void {}

    onDestroy(): void {
        this.stopMusic();
        this.cooldownMap.clear();
        if (this.audioNode?.isValid) {
            this.audioNode.destroy();
        }
        this.audioNode = null;
        this.sfxSource = null;
        this.musicSource = null;
    }

    async play(name: string): Promise<void> {
        await this.playSFX(name);
    }

    async playSFX(name: string): Promise<void> {
        if (!this.sfxEnabled || !this.sfxSource) {
            return;
        }

        const now = Date.now();
        const cooldownMs = this.options.cooldownMs ?? 100;
        const lastPlayedAt = this.cooldownMap.get(name) ?? 0;
        if (now - lastPlayedAt < cooldownMs) {
            return;
        }

        this.cooldownMap.set(name, now);
        const bundle = this.options.bundle ?? 'resources';
        const rootPath = this.options.rootPath ?? 'audio';
        const assetPath = this.options.sfxPathBuilder?.(name, rootPath) ?? `${rootPath}/${name}`;
        const clip = await this.app.assets?.LoadAsset<AudioClip>(bundle, assetPath, AudioClip);
        if (clip) {
            this.sfxSource.playOneShot(clip);
        }
    }

    async playMusic(name: string, restart: boolean = true): Promise<void> {
        if (!this.musicSource) {
            return;
        }

        if (!restart && this.currentMusicName === name && this.musicSource.playing) {
            return;
        }

        this.currentMusicName = name;
        this.musicSource.stop();
        if (!this.musicEnabled) {
            return;
        }

        const bundle = this.options.bundle ?? 'resources';
        const rootPath = this.options.rootPath ?? 'audio';
        const assetPath = this.options.musicPathBuilder?.(name, rootPath) ?? `${rootPath}/${name}`;
        const clip = await this.app.assets?.LoadAsset<AudioClip>(bundle, assetPath, AudioClip);
        if (!clip) {
            return;
        }

        this.musicSource.clip = clip;
        this.musicSource.play();
    }

    async playBgm(name: string, restart: boolean = true): Promise<void> {
        await this.playMusic(name, restart);
    }

    stopMusic(): void {
        this.musicSource?.stop();
    }

    pauseMusic(): void {
        this.musicSource?.pause();
    }

    resumeMusic(): void {
        if (this.musicEnabled && this.musicSource && !this.musicSource.playing) {
            this.musicSource.play();
        }
    }

    pauseBGM(): void {
        this.pauseMusic();
    }

    resumeBGM(): void {
        this.resumeMusic();
    }

    setMusicEnabled(enabled: boolean): void {
        this.musicEnabled = enabled;
        this.applyVolumes();
        if (!enabled) {
            this.stopMusic();
        } else if (this.currentMusicName) {
            void this.playMusic(this.currentMusicName, true);
        }
    }

    setSFXEnabled(enabled: boolean): void {
        this.sfxEnabled = enabled;
        this.applyVolumes();
    }

    setMusicVolume(volume: number): void {
        if (this.musicSource) {
            this.musicSource.volume = clamp01(volume);
        }
    }

    setBGMVolume(volume: number): void {
        this.setMusicVolume(volume);
    }

    setSFXVolume(volume: number): void {
        if (this.sfxSource) {
            this.sfxSource.volume = clamp01(volume);
        }
    }

    private applyVolumes(): void {
        if (this.musicSource) {
            this.musicSource.volume = this.musicEnabled ? clamp01(this.options.musicVolume ?? 1) : 0;
        }

        if (this.sfxSource) {
            this.sfxSource.volume = this.sfxEnabled ? clamp01(this.options.sfxVolume ?? 1) : 0;
        }
    }
}
