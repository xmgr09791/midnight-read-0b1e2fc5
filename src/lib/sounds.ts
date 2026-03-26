// Sound effects using Web Audio API - no external dependencies needed
const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function ensureContext() {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.15) {
  if (!audioCtx) return;
  ensureContext();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + duration);
}

export function playTradeSound() {
  // Quick click/confirmation sound
  playTone(800, 0.08, 'square', 0.08);
  setTimeout(() => playTone(1200, 0.08, 'square', 0.06), 60);
}

export function playWinSound() {
  // Rising arpeggio - celebratory
  const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.3, 'sine', 0.12), i * 100);
  });
  // Shimmer
  setTimeout(() => playTone(1568, 0.5, 'sine', 0.06), 400);
}

export function playLossSound() {
  // Descending - muted disappointment
  playTone(400, 0.3, 'triangle', 0.1);
  setTimeout(() => playTone(300, 0.4, 'triangle', 0.08), 150);
  setTimeout(() => playTone(220, 0.5, 'triangle', 0.05), 300);
}

export function playTickSound() {
  playTone(600, 0.02, 'sine', 0.03);
}

export function playSuccessNotification() {
  // Bright, pleasant chime for deposit approval
  playTone(880, 0.15, 'sine', 0.12);
  setTimeout(() => playTone(1100, 0.15, 'sine', 0.1), 120);
  setTimeout(() => playTone(1320, 0.25, 'sine', 0.08), 240);
}
