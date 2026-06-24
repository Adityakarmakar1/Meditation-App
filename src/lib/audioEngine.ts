// MindQuest Audio Engine - Ambient Soundscapes & Meditation Audio

class AudioEngine {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private gainNodes: GainNode[] = [];
  private isPlaying = false;
  private volume = 0.7;
  private currentPreset: string = 'default';
  private intervalIds: ReturnType<typeof setInterval>[] = [];

  init() {
    if (this.audioContext) return;
    
    this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.audioContext.destination);
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  // Create a drone/pad sound for meditation background
  playMeditationBackground() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;
    this.stopAll();
    this.isPlaying = true;

    const ctx = this.audioContext;

    // Base drone - deep calming tone
    this.createDrone(65.41, 0.15, 'sine'); // C2 - very deep
    this.createDrone(98.00, 0.1, 'sine'); // G2
    this.createDrone(130.81, 0.08, 'sine'); // C3
    this.createDrone(196.00, 0.05, 'sine'); // G3

    // Add subtle LFO modulation for movement
    this.addLfoModulation(0.1, 0.05);

    // Occasional high harmonics
    this.createHarmonicTap(523.25, 0.02); // C5
    this.createHarmonicTap(659.25, 0.015); // E5

    this.currentPreset = 'meditation';
  }

  // Play breathing guide tones
  playBreathingGuide(breathCycleSeconds: number = 8) {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const cycleTime = breathCycleSeconds;
    
    // Create a gentle sine wave for breathing cue
    const breatheOsc = ctx.createOscillator();
    const breatheGain = ctx.createGain();
    
    breatheOsc.type = 'sine';
    breatheOsc.frequency.value = 220; // A3 - gentle tone
    
    breatheGain.gain.value = 0;
    breatheOsc.connect(breatheGain);
    breatheGain.connect(this.masterGain);
    
    breatheOsc.start();
    this.oscillators.push(breatheOsc);
    this.gainNodes.push(breatheGain);

    // Modulate volume for inhale (4s) / exhale (4s)
    const modulateBreath = () => {
      if (!this.isPlaying || !breatheGain.gain) return;
      
      const now = ctx.currentTime;
      // Inhale - fade in
      breatheGain.gain.cancelScheduledValues(now);
      breatheGain.gain.setValueAtTime(0, now);
      breatheGain.gain.linearRampToValueAtTime(0.08, now + cycleTime / 2);
      // Exhale - fade out
      breatheGain.gain.linearRampToValueAtTime(0, now + cycleTime);
    };

    modulateBreath();
    const intervalId = setInterval(modulateBreath, cycleTime * 1000);
    this.intervalIds.push(intervalId);
  }

  // Play session complete fanfare
  playSessionComplete() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      const startTime = ctx.currentTime + i * 0.2;
      osc.start(startTime);
      osc.stop(startTime + 0.8);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.12, startTime + 0.1);
      gain.gain.linearRampToValueAtTime(0, startTime + 0.8);
    });
  }

  // Play level up fanfare
  playLevelUp() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const notes = [392.00, 493.88, 587.33, 783.99, 987.77]; // G4, B4, D5, G5, B5
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.value = freq;
      
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      const startTime = ctx.currentTime + i * 0.15;
      osc.start(startTime);
      osc.stop(startTime + 0.6);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.1, startTime + 0.08);
      gain.gain.linearRampToValueAtTime(0, startTime + 0.6);
    });
  }

  // Play coin collect sound
  playCoinSound() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = 1200;
    
    gain.gain.value = 0.1;
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    const now = ctx.currentTime;
    osc.start(now);
    osc.stop(now + 0.15);
    
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  }

  // Play XP gain sound
  playXPSound() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = 880;
    
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    const now = ctx.currentTime;
    osc.start(now);
    osc.stop(now + 0.2);
    
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  }

  // Play zone heal sound
  playZoneHeal() {
    this.init();
    if (!this.audioContext || !this.masterGain) return;

    const ctx = this.audioContext;
    const notes = [349.23, 440.00, 523.25, 659.25, 783.99]; // F4, A4, C5, E5, G5
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      const startTime = ctx.currentTime + i * 0.25;
      osc.start(startTime);
      osc.stop(startTime + 1.5);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.08, startTime + 0.2);
      gain.gain.linearRampToValueAtTime(0, startTime + 1.5);
    });
  }

  private createDrone(freq: number, volume: number, type: OscillatorType) {
    if (!this.audioContext || !this.masterGain) return;
    
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    this.oscillators.push(osc);
    this.gainNodes.push(gain);
  }

  private addLfoModulation(rate: number, depth: number) {
    if (!this.audioContext) return;
    
    const ctx = this.audioContext;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    
    lfo.type = 'sine';
    lfo.frequency.value = rate;
    lfoGain.gain.value = depth;
    
    lfo.connect(lfoGain);
    
    // Apply to existing oscillators
    this.oscillators.forEach(osc => {
    if (osc.frequency) {
        lfoGain.connect(osc.frequency);
      }
    });
    
    lfo.start();
    this.oscillators.push(lfo);
  }

  private createHarmonicTap(freq: number, volume: number) {
    if (!this.audioContext || !this.masterGain) return;
    
    const ctx = this.audioContext;
    
    const playTap = () => {
      if (!this.isPlaying) return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      const now = ctx.currentTime;
      osc.start(now);
      osc.stop(now + 3);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.5);
      gain.gain.linearRampToValueAtTime(0, now + 3);
    };

    // Play initial tap
    playTap();
    
    // Schedule random taps
    const scheduleRandom = () => {
      if (!this.isPlaying) return;
      const delay = 4000 + Math.random() * 8000;
      setTimeout(() => {
        if (this.isPlaying) {
          playTap();
          scheduleRandom();
        }
      }, delay);
    };
    scheduleRandom();
  }

  stopAll() {
    this.isPlaying = false;
    
    // Clear intervals
    this.intervalIds.forEach(id => clearInterval(id));
    this.intervalIds = [];
    
    // Stop all oscillators
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {
        // Already stopped
      }
    });
    
    this.oscillators = [];
    this.gainNodes = [];
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const audioEngine = new AudioEngine();
