/**
 * Witnesses read their clues aloud with the device's own speech voice. Only voices that run on
 * the device (`localService`) are used, so nothing is ever sent over the network; with no local
 * voice the game stays quiet and the caption carries the clue. Any new line, or `hush()`, stops
 * the one before (the child can always skip).
 */

let voices: SpeechSynthesisVoice[] = [];

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : null;
}

function loadVoices() {
  const s = synth();
  if (!s) return;
  voices = s.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith('en'));
}

if (synth()) {
  loadVoices();
  synth()!.addEventListener?.('voiceschanged', loadVoices);
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (voices.length === 0) loadVoices();
  const by = (lang: string) => voices.find((v) => v.lang.replace('_', '-').toLowerCase() === lang);
  return by('en-us') ?? by('en-gb') ?? voices[0] ?? null;
}

export function canSpeak(): boolean {
  return pickVoice() !== null;
}

/** Says `text` in a voice pitched for the speaker (0.6..1.6). Stops whatever was being said. */
export function say(text: string, pitch = 1, onEnd?: () => void): void {
  const s = synth();
  const voice = pickVoice();
  if (!s || !voice) {
    onEnd?.();
    return;
  }
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.92;
  u.pitch = pitch;
  if (onEnd) {
    u.onend = () => onEnd();
    u.onerror = () => onEnd();
  }
  s.speak(u);
}

export function hush(): void {
  synth()?.cancel();
}
