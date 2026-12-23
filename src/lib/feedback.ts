// Felt as well as seen: a soft tone and (where supported) a short haptic tick
// when the mic starts and stops. iPhone browsers ignore vibration; the sound
// is the main signal. Off when the "Soft mic sound" setting is off.

let ctx: AudioContext | null = null;

export function feedbackTick(kind: "start" | "stop", enabled = true): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    navigator.vibrate?.(kind === "start" ? 20 : [12, 40, 12]);
  } catch {
    // not supported
  }
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = kind === "start" ? 660 : 440;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
    // Left running, it holds the phone's sound output at the speed it had before the microphone opened.
    const beep = ctx;
    osc.onended = () => void beep.suspend().catch(() => {});
  } catch {
    // audio not available
  }
}
