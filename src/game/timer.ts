export class GameTimer {
  private startTimestamp: number = 0;
  private pauseTime: number = 0;
  private _paused: boolean = false;
  private _time: number = 0;

  start() {
    this.startTimestamp = performance.now();
    this._paused = false;
    this._time = 0;
  }

  pause() {
    if (!this._paused) {
      this._paused = true;
      this.pauseTime = performance.now();
    }
  }

  resume() {
    if (this._paused) {
      this.startTimestamp += performance.now() - this.pauseTime;
      this._paused = false;
    }
  }

  update() {
    if (!this._paused) {
      this._time = performance.now() - this.startTimestamp;
    }
    return this._time;
  }

  get time() { return this._time; }
  get paused() { return this._paused; }
}
