// audio.js — suara synth WebAudio RANGKAI: gedebuk, letup, roket, dan jingle sukses.

export function buatMesinAudio() {
  return { konteks: null, aktif: true, terakhirRoket: 0 };
}

export function nyalakanAudio(audio) {
  if (!audio.konteks) {
    const Konteks = window.AudioContext || window.webkitAudioContext;
    if (Konteks) audio.konteks = new Konteks();
  }
  if (audio.konteks && audio.konteks.state === 'suspended') audio.konteks.resume();
  return audio.konteks;
}

function bunyikanNada(audio, frekuensiAwal, frekuensiAkhir, durasi, jenis, volume) {
  if (!audio.aktif) return;
  const ctx = nyalakanAudio(audio);
  if (!ctx) return;
  const osilator = ctx.createOscillator();
  const penguat = ctx.createGain();
  const sekarang = ctx.currentTime;
  osilator.type = jenis;
  osilator.frequency.setValueAtTime(frekuensiAwal, sekarang);
  osilator.frequency.exponentialRampToValueAtTime(Math.max(20, frekuensiAkhir), sekarang + durasi);
  penguat.gain.setValueAtTime(volume, sekarang);
  penguat.gain.exponentialRampToValueAtTime(0.001, sekarang + durasi);
  osilator.connect(penguat).connect(ctx.destination);
  osilator.start(sekarang);
  osilator.stop(sekarang + durasi);
}

function bunyikanDerau(audio, durasi, volume, frekuensiSaring) {
  if (!audio.aktif) return;
  const ctx = nyalakanAudio(audio);
  if (!ctx) return;
  const panjang = Math.floor(ctx.sampleRate * durasi);
  const buffer = ctx.createBuffer(1, panjang, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < panjang; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / panjang);
  const sumber = ctx.createBufferSource();
  sumber.buffer = buffer;
  const saring = ctx.createBiquadFilter();
  saring.type = 'lowpass';
  saring.frequency.value = frekuensiSaring;
  const penguat = ctx.createGain();
  penguat.gain.value = volume;
  sumber.connect(saring).connect(penguat).connect(ctx.destination);
  sumber.start();
}

export function mainkanGedebuk(audio) {
  bunyikanNada(audio, 110, 45, 0.16, 'sine', 0.28);
  bunyikanDerau(audio, 0.1, 0.12, 500);
}

export function mainkanLetup(audio) {
  bunyikanNada(audio, 180, 40, 0.35, 'sawtooth', 0.25);
  bunyikanDerau(audio, 0.4, 0.35, 900);
}

export function mainkanPatahan(audio) {
  bunyikanDerau(audio, 0.14, 0.22, 2400);
  bunyikanNada(audio, 320, 90, 0.12, 'square', 0.08);
}

export function mainkanRoket(audio) {
  const sekarang = performance.now();
  if (sekarang - audio.terakhirRoket < 240) return;
  audio.terakhirRoket = sekarang;
  bunyikanDerau(audio, 0.22, 0.14, 1200);
}

export function mainkanSukses(audio) {
  bunyikanNada(audio, 523, 523, 0.14, 'triangle', 0.2);
  setTimeout(() => bunyikanNada(audio, 659, 659, 0.14, 'triangle', 0.2), 110);
  setTimeout(() => bunyikanNada(audio, 784, 784, 0.26, 'triangle', 0.22), 220);
}

export function mainkanKlik(audio) {
  bunyikanNada(audio, 660, 520, 0.06, 'triangle', 0.12);
}
