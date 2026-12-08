const MUTE_STORAGE_KEY = "chat-sound-muted";

let audioCtx = null;

function getOrCreateAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

if (typeof window !== "undefined") {
  const unlock = () => {
    getOrCreateAudioContext();
  };
  window.addEventListener("click", unlock, { once: true, passive: true });
  window.addEventListener("keydown", unlock, { once: true, passive: true });
}

export function isSoundMuted() {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(Boolean(muted)));
  } catch {
    // ignore storage errors
  }
}

export function playNotificationSound() {
  if (isSoundMuted()) return;

  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 660, start: 0, duration: 0.075 },
      { freq: 880, start: 0.075, duration: 0.075 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.08, now + note.start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration);
    }
  } catch {
    // ignore blocked or unsupported audio
  }
}
