export interface InputEvent {
  type: 'down' | 'up' | 'move';
  x: number;
  y: number;
  id: number; // touch id or key code
  time: number;
}

export class InputManager {
  private handlers: ((event: InputEvent) => void)[] = [];
  private canvas: HTMLCanvasElement | null = null;
  private keysDown: Set<number> = new Set();

  bind(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    // Touch events
    canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.onTouchEnd, { passive: false });
    // Mouse events
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mouseup', this.onMouseUp);
    // Keyboard events
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  unbind() {
    if (!this.canvas) return;
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    this.canvas.removeEventListener('touchend', this.onTouchEnd);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  onInput(handler: (event: InputEvent) => void) {
    this.handlers.push(handler);
  }

  clearHandlers() {
    this.handlers = [];
  }

  isKeyDown(code: number): boolean {
    return this.keysDown.has(code);
  }

  private emit(event: InputEvent) {
    this.handlers.forEach(h => h(event));
  }

  private getCanvasPos(clientX: number, clientY: number): { x: number; y: number } {
    if (!this.canvas) return { x: clientX, y: clientY };
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    };
  }

  private onTouchStart = (e: TouchEvent) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pos = this.getCanvasPos(touch.clientX, touch.clientY);
      this.emit({ type: 'down', x: pos.x, y: pos.y, id: touch.identifier, time: performance.now() });
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pos = this.getCanvasPos(touch.clientX, touch.clientY);
      this.emit({ type: 'move', x: pos.x, y: pos.y, id: touch.identifier, time: performance.now() });
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pos = this.getCanvasPos(touch.clientX, touch.clientY);
      this.emit({ type: 'up', x: pos.x, y: pos.y, id: touch.identifier, time: performance.now() });
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    const pos = this.getCanvasPos(e.clientX, e.clientY);
    this.emit({ type: 'down', x: pos.x, y: pos.y, id: -1, time: performance.now() });
  };

  private onMouseMove = (e: MouseEvent) => {
    const pos = this.getCanvasPos(e.clientX, e.clientY);
    this.emit({ type: 'move', x: pos.x, y: pos.y, id: -1, time: performance.now() });
  };

  private onMouseUp = (e: MouseEvent) => {
    const pos = this.getCanvasPos(e.clientX, e.clientY);
    this.emit({ type: 'up', x: pos.x, y: pos.y, id: -1, time: performance.now() });
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.keysDown.has(e.keyCode)) {
      this.keysDown.add(e.keyCode);
      // D=68, F=70, J=74, K=75 - map to lane positions
      // These map to note positionX values: -0.6, -0.2, 0.2, 0.6
      const keyMap: Record<number, number> = {
        68: -0.6,  // D -> leftmost
        70: -0.2,  // F -> center-left
        74: 0.2,   // J -> center-right
        75: 0.6,   // K -> rightmost
      };
      if (keyMap[e.keyCode] !== undefined) {
        // x is the positionX on the judge line, y=0.65 approximates judge line position
        this.emit({ type: 'down', x: 0.5 + keyMap[e.keyCode] * 0.4, y: 0.65, id: e.keyCode, time: performance.now() });
      }
      // Space as alternative input (hits center)
      if (e.keyCode === 32) {
        this.emit({ type: 'down', x: 0.5, y: 0.65, id: 32, time: performance.now() });
      }
      // Escape for pause
      if (e.keyCode === 27) {
        this.emit({ type: 'down', x: -1, y: -1, id: 27, time: performance.now() });
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysDown.delete(e.keyCode);
    // Emit up event for keyboard releases so hold/drag/flick can detect release
    const keyMap: Record<number, number> = {
      68: -0.6,
      70: -0.2,
      74: 0.2,
      75: 0.6,
      32: 0,
    };
    if (keyMap[e.keyCode] !== undefined) {
      this.emit({ type: 'up', x: 0.5 + keyMap[e.keyCode] * 0.4, y: 0.65, id: e.keyCode, time: performance.now() });
    }
  };
}
