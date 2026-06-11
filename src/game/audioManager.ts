export class AudioManager {
  private context: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private _buffer: AudioBuffer | null = null;
  private _startTime: number = 0;
  private _pauseTime: number = 0;
  private _playing: boolean = false;
  private _offset: number = 0;
  private sfxGainNode: GainNode | null = null;
  private hitSoundBuffer: AudioBuffer | null = null;

  async init() {
    this.context = new AudioContext();
    this.gainNode = this.context.createGain();
    this.gainNode.connect(this.context.destination);
    this.sfxGainNode = this.context.createGain();
    this.sfxGainNode.gain.value = 0.8;
    this.sfxGainNode.connect(this.context.destination);
    await this.loadHitSound();
  }

  /** Check if AudioContext is suspended (happens on mobile before user gesture) */
  get contextSuspended(): boolean {
    return this.context?.state === 'suspended';
  }

  /** Resume AudioContext — call from a user gesture handler on mobile */
  async ensureResumed(): Promise<void> {
    if (this.context && this.context.state === 'suspended') {
      try {
        await this.context.resume();
        console.log('AudioContext resumed successfully');
      } catch (e) {
        console.warn('Failed to resume AudioContext:', e);
      }
    }
  }

  private async loadHitSound() {
    if (!this.context) await this.init();
    try {
      const response = await fetch('/hit.mp3');
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        this.hitSoundBuffer = await this.context!.decodeAudioData(arrayBuffer);
      } else {
        console.warn('Failed to load hit.mp3, using generated sounds');
      }
    } catch (e) {
      console.warn('Error loading hit.mp3:', e);
    }
  }

  async loadFromUrl(url: string, offset: number = 0) {
    if (!this.context) await this.init();
    this._offset = offset;
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    this._buffer = await this.context!.decodeAudioData(arrayBuffer);
  }

  async loadFromBuffer(buffer: AudioBuffer, offset: number = 0) {
    if (!this.context) await this.init();
    this._buffer = buffer;
    this._offset = offset;
  }

  play() {
    if (!this.context || !this._buffer || this._playing) return;
    this.source = this.context.createBufferSource();
    this.source.buffer = this._buffer;
    this.source.connect(this.gainNode!);
    this._startTime = this.context.currentTime - this._pauseTime / 1000;
    this.source.start(0, this._pauseTime / 1000);
    this._playing = true;
  }

  pause() {
    if (!this._playing || !this.context) return;
    this._pauseTime = (this.context.currentTime - this._startTime) * 1000;
    this.source?.stop();
    this.source = null;
    this._playing = false;
  }

  resume() {
    this.play();
  }

  stop() {
    this.source?.stop();
    this.source = null;
    this._playing = false;
    this._pauseTime = 0;
  }

  setVolume(vol: number) {
    if (this.gainNode) this.gainNode.gain.value = vol;
  }

  setSfxVolume(vol: number) {
    if (this.sfxGainNode) this.sfxGainNode.gain.value = vol;
  }

  /**
   * Update the current musical key/chord so hit sounds harmonize.
   * Called from the engine when the chord changes.
   */
  setCurrentKey(chord: number[]) {
    this.currentKey = chord;
  }

  get currentTime(): number {
    if (!this._playing || !this.context) return this._pauseTime;
    return (this.context.currentTime - this._startTime) * 1000;
  }

  get playing() { return this._playing; }
  get duration() { return this._buffer ? this._buffer.duration * 1000 : 0; }
  get contextInstance() { return this.context; }

  // MIDI to frequency
  private noteFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * Play a hit sound using the external MP3 file.
   */
  playHitSound(noteType: string, result: string) {
    if (!this.context || !this.sfxGainNode) return;
    if (result === 'miss') return;

    // Use external MP3 file if available
    if (this.hitSoundBuffer) {
      const source = this.context.createBufferSource();
      source.buffer = this.hitSoundBuffer;
      source.connect(this.sfxGainNode);
      source.start();
      return;
    }

    // Fallback to generated drum sounds
    const ctx = this.context;
    const now = ctx.currentTime;

    switch (noteType) {
      case 'tap': {
        this.playSnareDrum(now);
        break;
      }
      case 'hold': {
        this.playKickDrum(now);
        break;
      }
      case 'flick': {
        this.playHiHat(now);
        break;
      }
      case 'drag': {
        this.playTomDrum(now);
        break;
      }
    }
  }

  /** Bell-like tone: sine + quiet harmonic, fast attack, medium decay */
  private playBellTone(freq: number, now: number, dur: number, vol: number) {
    const ctx = this.context!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, now);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);

    osc.start(now);
    osc.stop(now + dur);

    // Add quiet 2nd harmonic for brightness
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    gain2.gain.setValueAtTime(vol * 0.25, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.6);
    osc2.connect(gain2);
    gain2.connect(this.sfxGainNode!);
    osc2.start(now);
    osc2.stop(now + dur * 0.6);
  }

  /** Chime tone: triangle wave, longer sustain, gentle */
  private playChimeTone(freq: number, now: number, dur: number, vol: number) {
    const ctx = this.context!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3, now);

    // Soft attack, long sustain
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + dur);

    // Subtle octave below for warmth
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 0.5, now);
    gain2.gain.setValueAtTime(vol * 0.15, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.8);
    osc2.connect(gain2);
    gain2.connect(this.sfxGainNode!);
    osc2.start(now);
    osc2.stop(now + dur * 0.8);
  }

  /** Spark tone: very short, high, crisp */
  private playSparkTone(freq: number, now: number, dur: number, vol: number) {
    const ctx = this.context!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + dur);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(freq * 0.5, now);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + dur);
  }

  /** Mallet tone: soft, round, mid-range */
  private playMalletTone(freq: number, now: number, dur: number, vol: number) {
    const ctx = this.context!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 2, now);
    filter.frequency.exponentialRampToValueAtTime(freq, now + dur);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + dur);
  }

  /** Snare drum: bright, sharp, with noise */
  private playSnareDrum(now: number) {
    const ctx = this.context!;
    
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }
    
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2000, now);
    noiseFilter.Q.setValueAtTime(1, now);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.7, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    
    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGainNode!);
    noiseSource.start(now);
    
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, now);
    
    oscGain.gain.setValueAtTime(0.3, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    
    osc.connect(oscGain);
    oscGain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Kick drum: deep, boomy */
  private playKickDrum(now: number) {
    const ctx = this.context!;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
    
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    osc.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + 0.2);
    
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(50, now);
    osc2.frequency.exponentialRampToValueAtTime(25, now + 0.12);
    
    gain2.gain.setValueAtTime(0.5, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc2.connect(gain2);
    gain2.connect(this.sfxGainNode!);
    osc2.start(now);
    osc2.stop(now + 0.15);
  }

  /** Hi-hat: crisp, high frequency */
  private playHiHat(now: number) {
    const ctx = this.context!;
    
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
    }
    
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(5000, now);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.6, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    
    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGainNode!);
    noiseSource.start(now);
  }

  /** Tom drum: warm, mid-range */
  private playTomDrum(now: number) {
    const ctx = this.context!;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, now);
    
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + 0.18);
    
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(90, now);
    osc2.frequency.exponentialRampToValueAtTime(60, now + 0.12);
    
    gain2.gain.setValueAtTime(0.4, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc2.connect(gain2);
    gain2.connect(this.sfxGainNode!);
    osc2.start(now);
    osc2.stop(now + 0.15);
  }

  /**
   * Play a miss sound — soft muted thud, not harsh
   */
  playMissSound() {
    if (!this.context || !this.sfxGainNode) return;
    const ctx = this.context;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGainNode!);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}
