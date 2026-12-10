import { createEvent, createStore } from 'effector';

export type QuizSound = 'error' | 'celebration';

const storageKey = 'tenses-quiz.sound-volume';
const defaultVolume = 100;
const peakGain = 0.324;

function isVolume(percent: number) {
  return Number.isInteger(percent) && percent >= 0 && percent <= 100;
}

function readVolume(): number {
  if (typeof window === 'undefined') return defaultVolume;
  try {
    const saved = window.localStorage.getItem(storageKey);
    const percent = saved?.trim() ? Number(saved) : NaN;
    return isVolume(percent) ? percent : defaultVolume;
  } catch {
    return defaultVolume;
  }
}

export const soundVolumeChanged = createEvent<number>();
const validVolumeChanged = soundVolumeChanged.filter({ fn: isVolume });
const volumeRestored = createEvent<number>();
export const $soundVolume = createStore(readVolume())
  .on([validVolumeChanged, volumeRestored], (_, percent) => percent);

if (typeof window !== 'undefined') {
  validVolumeChanged.watch(percent => {
    try {
      window.localStorage.setItem(storageKey, String(percent));
    } catch {
      return;
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) volumeRestored(readVolume());
  });
}

const notes: Record<QuizSound, [frequency: number, duration: number][]> = {
  error: [[330, 0.09], [247, 0.13]],
  celebration: [[523.25, 0.10], [659.25, 0.10], [783.99, 0.14], [1046.50, 0.28]],
};

let audio: { context: AudioContext; output: GainNode } | undefined;
let playing: OscillatorNode | undefined;
let latestRequest = 0;

$soundVolume.updates.watch(percent => {
  if (audio) audio.output.gain.value = percent / 100;
  if (percent === 0) {
    latestRequest++;
    playing?.stop();
  }
});

export async function playQuizSound(sound: QuizSound): Promise<void> {
  const percent = $soundVolume.getState();
  if (percent === 0 || typeof AudioContext === 'undefined') return;
  const request = ++latestRequest;
  if (!audio || audio.context.state === 'closed') {
    const context = new AudioContext();
    const output = context.createGain();
    output.gain.value = percent / 100;
    output.connect(context.destination);
    audio = { context, output };
  }
  const { context, output } = audio;
  if (context.state !== 'running') await context.resume();
  if (request !== latestRequest) return;

  playing?.stop();
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = sound === 'celebration' ? 'triangle' : 'sine';
  tone.connect(volume);
  volume.connect(output);
  const start = context.currentTime;
  let when = start;
  for (const [frequency, duration] of notes[sound]) {
    tone.frequency.setValueAtTime(frequency, when);
    volume.gain.setValueAtTime(0, when);
    volume.gain.linearRampToValueAtTime(peakGain, when + 0.01);
    volume.gain.linearRampToValueAtTime(0, when + duration);
    when += duration + 0.015;
  }
  tone.onended = () => {
    tone.disconnect();
    volume.disconnect();
    if (playing === tone) playing = undefined;
  };
  playing = tone;
  tone.start(start);
  tone.stop(when);
}
