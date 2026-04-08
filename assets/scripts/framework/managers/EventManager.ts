import type { IManager } from '../core/IManager';

interface EventListener {
    callback: (...args: unknown[]) => void;
    target: unknown;
    scope: string;
}

export class EventManager implements IManager {
    private readonly eventMap = new Map<string, EventListener[]>();

    initialize(): void {}

    update(_dt: number): void {}

    onDestroy(): void {
        this.eventMap.clear();
    }

    emit(eventName: string, ...args: unknown[]): void {
        const listeners = this.eventMap.get(eventName);
        if (!listeners || listeners.length === 0) {
            return;
        }

        for (const listener of [...listeners]) {
            try {
                listener.callback.apply(listener.target, args);
            } catch (error) {
                console.error(`[EventManager] Listener failed for "${eventName}"`, error);
            }
        }
    }

    on(
        eventName: string,
        callback: (...args: unknown[]) => void,
        target: unknown = null,
        scope: string = ''
    ): void {
        const listeners = this.eventMap.get(eventName) ?? [];
        const exists = listeners.some(listener => listener.callback === callback && listener.target === target);
        if (!exists) {
            listeners.push({ callback, target, scope });
            this.eventMap.set(eventName, listeners);
        }
    }

    once(
        eventName: string,
        callback: (...args: unknown[]) => void,
        target: unknown = null,
        scope: string = ''
    ): void {
        const wrapper = (...args: unknown[]) => {
            callback.apply(target, args);
            this.off(eventName, wrapper, target, scope);
        };

        this.on(eventName, wrapper, target, scope);
    }

    off(
        eventName: string,
        callback: (...args: unknown[]) => void,
        target: unknown = null,
        scope: string = ''
    ): void {
        const listeners = this.eventMap.get(eventName);
        if (!listeners) {
            return;
        }

        const filtered = listeners.filter(listener => {
            return !(
                listener.callback === callback &&
                listener.target === target &&
                listener.scope === scope
            );
        });

        if (filtered.length === 0) {
            this.eventMap.delete(eventName);
            return;
        }

        this.eventMap.set(eventName, filtered);
    }

    clear(scope: string = ''): void {
        if (!scope) {
            this.eventMap.clear();
            return;
        }

        for (const [eventName, listeners] of this.eventMap) {
            const filtered = listeners.filter(listener => listener.scope !== scope);
            if (filtered.length === 0) {
                this.eventMap.delete(eventName);
            } else {
                this.eventMap.set(eventName, filtered);
            }
        }
    }
}
