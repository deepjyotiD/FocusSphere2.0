'use client';

import { useRef, useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import {
  Volume2,
  VolumeX,
  CloudRain,
  Coffee,
  TreePine,
  Waves,
  Music,
} from 'lucide-react';

interface SoundOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  // We'll use Web Audio API with oscillators for demo
  frequency?: number;
}

const sounds: SoundOption[] = [
  { id: 'rain', label: 'Rain', icon: <CloudRain size={16} /> },
  { id: 'cafe', label: 'Café', icon: <Coffee size={16} /> },
  { id: 'forest', label: 'Forest', icon: <TreePine size={16} /> },
  { id: 'whitenoise', label: 'White Noise', icon: <Waves size={16} /> },
  { id: 'lofi', label: 'Lo-Fi', icon: <Music size={16} /> },
];

// Create ambient sound using Web Audio API
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private timers: NodeJS.Timeout[] = [];
  private currentSound: string | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = 0.3;
    }
    // ensure context is running
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(volume * 0.5, this.ctx.currentTime, 0.1);
    }
  }

  stop() {
    this.nodes.forEach(node => {
      try {
        if (node instanceof OscillatorNode || node instanceof AudioBufferSourceNode) {
          node.stop();
        }
        node.disconnect();
      } catch (e) { /* already stopped or disconnected */ }
    });
    this.nodes = [];
    
    this.timers.forEach(clearTimeout);
    this.timers = [];
    
    this.currentSound = null;
  }

  play(soundId: string) {
    this.init();
    if (this.currentSound === soundId) return;
    this.stop();
    this.currentSound = soundId;

    if (!this.ctx || !this.masterGain) return;

    switch (soundId) {
      case 'rain':    this.createRainEnvironment(); break;
      case 'cafe':    this.createCafeEnvironment(); break;
      case 'forest':  this.createForestEnvironment(); break;
      case 'whitenoise': this.createContinuousNoise('white', 0.5); break;
      case 'lofi':    this.createLoFiSequence(); break;
    }
  }

  // --- Environment Generators ---

  private createContinuousNoise(type: 'white' | 'pink' | 'brown' | 'green', gainLevel: number, cutoffFrequency?: number) {
    if (!this.ctx || !this.masterGain) return null;
    
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    
    // For Paul Kellett's pink noise algorithm
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        
        switch (type) {
            case 'brown':
                lastOut = (lastOut + (0.02 * white)) / 1.02;
                data[i] = lastOut * 3.5;
                break;
            case 'pink':
                // Paul Kellett's accurate pink noise algorithm
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                b3 = 0.86650 * b3 + white * 0.3104856;
                b4 = 0.55000 * b4 + white * 0.5329522;
                b5 = -0.7616 * b5 - white * 0.0168980;
                data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
                data[i] *= 0.11; // Gain compensation
                b6 = white * 0.115926;
                break;
            case 'green':
                // Approximation of green noise
                data[i] = (lastOut + (0.05 * white)) / 1.05;
                lastOut = data[i];
                data[i] *= 2.5;
                break;
            default: // white
                data[i] = white * 0.5;
        }
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = gainLevel;

    if (cutoffFrequency) {
      const filter = this.ctx.createBiquadFilter();
      // Default to lowpass for warmth to avoid "white noise" harshness
      filter.type = type === 'green' ? 'bandpass' : 'lowpass';
      filter.frequency.value = cutoffFrequency;
      source.connect(filter);
      filter.connect(noiseGain);
      this.nodes.push(filter);
    } else {
      source.connect(noiseGain);
    }

    noiseGain.connect(this.masterGain);
    source.start();
    
    this.nodes.push(source, noiseGain);
    return noiseGain;
  }

  private createRainEnvironment() {
    // Base rain wash
    this.createContinuousNoise('brown', 0.8, 600);
    this.createContinuousNoise('pink', 0.2, 1000);
    
    // Random heavy drops
    const triggerDrop = () => {
      if (this.currentSound !== 'rain' || !this.ctx) return;
      
      const osc = this.ctx.createOscillator();
      const dropGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600 + Math.random() * 400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.1);
      
      filter.type = 'highpass';
      filter.frequency.value = 1000;
      
      dropGain.gain.setValueAtTime(0, this.ctx.currentTime);
      dropGain.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, this.ctx.currentTime + 0.01);
      dropGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
      
      osc.connect(filter);
      filter.connect(dropGain);
      dropGain.connect(this.masterGain!);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
      
      this.nodes.push(osc, dropGain, filter);
      
      this.timers.push(setTimeout(triggerDrop, 200 + Math.random() * 800));
    };
    
    triggerDrop();
  }

  private createCafeEnvironment() {
    this.createContinuousNoise('pink', 0.1, 800);
    this.createContinuousNoise('brown', 0.25, 400); // Muted background rumble
    
    // Simulate scattered clinking/murmur tones
    const triggerClink = () => {
      if (this.currentSound !== 'cafe' || !this.ctx) return;
      
      const osc = this.ctx.createOscillator();
      const clinkGain = this.ctx.createGain();
      
      // Random high pitch for cup/glass
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000 + Math.random() * 2000, this.ctx.currentTime);
      
      clinkGain.gain.setValueAtTime(0, this.ctx.currentTime);
      clinkGain.gain.linearRampToValueAtTime(0.01 + Math.random() * 0.02, this.ctx.currentTime + 0.01);
      clinkGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
      
      osc.connect(clinkGain);
      clinkGain.connect(this.masterGain!);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
      
      this.nodes.push(osc, clinkGain);
      this.timers.push(setTimeout(triggerClink, 2000 + Math.random() * 6000));
    };
    
    // Jazz Upright Bass (Walking)
    const bassNotes = [87.31, 98.00, 103.83, 110.00, 116.54, 130.81, 146.83, 155.56]; // F, G, Ab, A, Bb, C, D, Eb
    let beatCount = 0;
    const triggerBass = () => {
      if (this.currentSound !== 'cafe' || !this.ctx) return;

      // Only play notes on a steady pulse (walking bass)
      const osc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      
      // Pick a semi-random note from our "blues/dorian" scale
      const noteFreq = bassNotes[Math.floor(Math.random() * bassNotes.length)];
      osc.frequency.setValueAtTime(noteFreq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, this.ctx.currentTime);

      // Pluck envelope
      bassGain.gain.setValueAtTime(0, this.ctx.currentTime);
      bassGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.02); // quick attack
      bassGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4); // quick decay

      osc.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(this.masterGain!);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);

      this.nodes.push(osc, bassGain, filter);

      // Swing feel: alternating duration for a swung quarter note feel
      const isSwingBeat = beatCount % 2 === 1;
      const delay = isSwingBeat ? 550 : 450;
      beatCount++;

      this.timers.push(setTimeout(triggerBass, delay));
    };

    // Soft Ride Cymbal (Swing Pattern)
    const triggerCymbal = () => {
      if (this.currentSound !== 'cafe' || !this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 0.5; // 0.5 sec buffer
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
      }
      
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.value = 6000;
      
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
      noiseGain.gain.linearRampToValueAtTime(0.02, this.ctx.currentTime + 0.01);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.masterGain!);
      
      noise.start();
      this.nodes.push(noise, noiseGain, noiseFilter);

      // Ting... ting-a-ting...
      const nextDelay = Math.random() > 0.6 ? 333 : 666; // triplet feel timing (approx 90 bpm)
      this.timers.push(setTimeout(triggerCymbal, nextDelay));
    }

    triggerClink();
    triggerBass();
    triggerCymbal();
  }

  private createForestEnvironment() {
    // Wind through trees
    this.createContinuousNoise('green', 0.4, 1200);
    this.createContinuousNoise('pink', 0.1, 2500);
    
    // Bird chirps
    const triggerBird = () => {
      if (this.currentSound !== 'forest' || !this.ctx) return;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      
      const startFreq = 2000 + Math.random() * 2000;
      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      
      // Quick pitch swoop
      if (Math.random() > 0.5) {
        osc.frequency.exponentialRampToValueAtTime(startFreq + 1000, this.ctx.currentTime + 0.1);
      } else {
        osc.frequency.exponentialRampToValueAtTime(startFreq - 800, this.ctx.currentTime + 0.15);
      }
      
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.03 + Math.random() * 0.02, this.ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
      
      this.nodes.push(osc, gain);
      this.timers.push(setTimeout(triggerBird, 2000 + Math.random() * 6000));
    };
    
    triggerBird();
  }

  private createLoFiSequence() {
    if (!this.ctx || !this.masterGain) return;
    
    // C Major 7, A minor 7, F Major 7, G dominant 7
    const chords = [
      [261.63, 329.63, 392.00, 493.88], // CMaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // FMaj7
      [196.00, 246.94, 293.66, 349.23], // G7
    ];
    let step = 0;
    
    // Vinyl crackle (light brown noise)
    this.createContinuousNoise('brown', 0.05, 3000);

    const playChord = () => {
      if (this.currentSound !== 'lofi' || !this.ctx) return;
      const freqSet = chords[step];
      
      freqSet.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const oscGain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();
        
        osc.type = index % 2 === 0 ? 'sine' : 'triangle';
        // Subtle detune for warmth
        osc.frequency.value = (freq * 0.5) + (Math.random() * 2 - 1); 
        
        oscGain.gain.setValueAtTime(0, this.ctx!.currentTime);
        oscGain.gain.linearRampToValueAtTime(0.08, this.ctx!.currentTime + 0.5); // Soft attack
        oscGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 3.5); // Slow decay
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, this.ctx!.currentTime);
        filter.frequency.exponentialRampToValueAtTime(800, this.ctx!.currentTime + 1.0);
        
        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(this.masterGain!);
        
        osc.start();
        osc.stop(this.ctx!.currentTime + 4.0);
        
        this.nodes.push(osc, oscGain, filter);
      });
      
      step = (step + 1) % chords.length;
      this.timers.push(setTimeout(playChord, 3000)); // Next chord every 3 seconds
    };
    
    playChord();
  }
}

let soundEngine: AmbientSoundEngine | null = null;

export default function AmbientSoundBar() {
  const { ambientSound, ambientVolume, setAmbientSound, setAmbientVolume } = useStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!soundEngine) {
        soundEngine = new AmbientSoundEngine();
      }
    }
  }, []);

  useEffect(() => {
    if (!soundEngine) return;
    if (ambientSound) {
      soundEngine.play(ambientSound);
      setIsInitialized(true);
    } else {
      soundEngine.stop();
    }
  }, [ambientSound]);

  useEffect(() => {
    if (soundEngine && isInitialized) {
      soundEngine.setVolume(ambientVolume);
    }
  }, [ambientVolume, isInitialized]);

  const handleToggleSound = (id: string) => {
    if (ambientSound === id) {
      setAmbientSound(null);
    } else {
      setAmbientSound(id);
    }
  };

  return (
    <div className="ambient-bar">
      <div className="ambient-sounds">
        {sounds.map(sound => (
          <button
            key={sound.id}
            className={`ambient-btn ${ambientSound === sound.id ? 'active' : ''}`}
            onClick={() => handleToggleSound(sound.id)}
            title={sound.label}
          >
            {sound.icon}
            <span className="ambient-label">{sound.label}</span>
          </button>
        ))}
      </div>
      
      <div className="ambient-volume">
        {ambientSound ? (
          <Volume2 size={14} />
        ) : (
          <VolumeX size={14} />
        )}
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={ambientVolume}
          onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
          className="volume-slider"
        />
      </div>
    </div>
  );
}
