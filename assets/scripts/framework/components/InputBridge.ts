import { _decorator, Component, EventTouch, input, Input } from 'cc';
import { FrameworkApp } from '../core/FrameworkApp';
import { FrameworkEvent } from '../core/FrameworkEvent';

const { ccclass, property } = _decorator;

@ccclass('InputBridge')
export class InputBridge extends Component {
    @property
    touchStartEventName = FrameworkEvent.InputTap;

    @property
    emitTouchMove = false;

    onEnable(): void {
        input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        if (this.emitTouchMove) {
            input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        }
    }

    onDisable(): void {
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    }

    private onTouchStart(event: EventTouch): void {
        FrameworkApp.getInstance().events?.emit(this.touchStartEventName, event);
    }

    private onTouchMove(event: EventTouch): void {
        FrameworkApp.getInstance().events?.emit(`${this.touchStartEventName}:move`, event);
    }
}
