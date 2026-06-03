// Web Audio API offline synth player for high-quality clicks and bells
let audioCtx: AudioContext | null = null;
let isMutedGlobal = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    // Standard audio context
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Try to resume if suspended
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function setMuteState(muted: boolean) {
  isMutedGlobal = muted;
  if (muted && audioCtx) {
    audioCtx.suspend();
  } else if (!muted && audioCtx) {
    audioCtx.resume();
  }
}

export function playTick() {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    // Generate a high-quality clinical wooden block / clock tick sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    // Woodblock style pitch sweep: 1500Hz down to 200Hz in 50ms
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.04);

    // Short envelope
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch (e) {
    console.warn("Audio Context error: ", e);
  }
}

export function playBell() {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    // Generate a beautiful cathedral-like high-frequency bell chime
    // Perfect for marking transition from rest to squeeze
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(filter);
    gain2.connect(filter);
    filter.connect(ctx.destination);

    // Bell frequencies (partials)
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, ctx.currentTime); // Pitch A5

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1320, ctx.currentTime); // E6 fifth harmonic

    // Warm high-pass filter to keep it sparkling
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);

    // Envelope for Bell decay: sharp attack, long ringing tail
    gain1.gain.setValueAtTime(0.001, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

    gain2.gain.setValueAtTime(0.001, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    osc1.start();
    osc2.start();

    osc1.stop(ctx.currentTime + 1.3);
    osc2.stop(ctx.currentTime + 1.3);
  } catch (e) {
    console.warn("Audio Context bell error: ", e);
  }
}

export function playCompletingChime() {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    // Beautiful rising chord to celebrate completion
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major arpeggio
    
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.value = freq;
      osc.type = 'sine';
      
      const startTime = now + idx * 0.12;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.15, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.8);
      
      osc.start(startTime);
      osc.stop(startTime + 0.9);
    });
  } catch (e) {}
}

export function resumeCtx() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}
