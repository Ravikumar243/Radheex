// Sound utility for coin / casino chip click
const audioPool = [];
const POOL_SIZE = 4;

if (typeof window !== "undefined" && typeof Audio !== "undefined") {
  try {
    for (let i = 0; i < POOL_SIZE; i++) {
      const a = new Audio("/sounds/chip.wav");
      a.preload = "auto";
      audioPool.push(a);
    }
  } catch {
    // Ignore initialization errors
  }
}

let poolIndex = 0;

// Web Audio synthesizer fallback for realistic casino chip clink
const playSynthesizedCoinSound = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Resonant chip clink frequencies
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(3200, now);
    osc1.frequency.exponentialRampToValueAtTime(1000, now + 0.07);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(4500, now);
    osc2.frequency.exponentialRampToValueAtTime(1800, now + 0.05);

    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.07);
    osc2.stop(now + 0.07);
  } catch {
    // Fallback silent
  }
};

export const playCoinSound = () => {
  try {
    if (audioPool.length > 0) {
      const audio = audioPool[poolIndex];
      poolIndex = (poolIndex + 1) % audioPool.length;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          playSynthesizedCoinSound();
        });
      }
    } else {
      playSynthesizedCoinSound();
    }
  } catch {
    playSynthesizedCoinSound();
  }
};
