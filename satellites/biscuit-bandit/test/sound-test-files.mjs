// Test sound files for the SOUND lane, made here in code (never from outside, never
// committed: they are written to scratch). WAVs are written by this script; the Ogg
// and MP3 copies are encoded by Blender's own ffmpeg (test/sound-encode.py), because
// this box has no other encoder.
//   paw_pavement.wav     one soft knock (1.2 kHz), 0.18 s, mono 22050
//   bark_1..3.wav        three short tones (500, 700, 900 Hz), 0.35 s, mono 22050
//   broken.ogg           not a sound file at all (text): must fall back, never throw
//   song_short.wav       10 s of a soft chord, stereo 44100 (the music test)
//   song_3min.wav        180 s of the same (what a three-minute song costs)
// Usage: node test/sound-test-files.mjs <out dir> [--long]
//        then: blender --background --factory-startup --python test/sound-encode.py -- <out dir>
import fs from 'fs';
const out = process.argv[2] || '/tmp/biscuit-scratch-sound/testfiles';
const long = process.argv.includes('--long');
fs.mkdirSync(out, { recursive: true });

function wav(path, chans, rate, n, fn) {
  const b = Buffer.alloc(44 + n * chans * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * chans * 2, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(chans, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * chans * 2, 28); b.writeUInt16LE(chans * 2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * chans * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < chans; c++) {
    const v = Math.max(-1, Math.min(1, fn(i / rate, c)));
    b.writeInt16LE(Math.round(v * 32767), 44 + (i * chans + c) * 2);
  }
  fs.writeFileSync(path, b);
}
const env = (t, a, d) => Math.min(1, t / a) * Math.exp(-t / d);
wav(out + '/paw_pavement.wav', 1, 22050, Math.round(22050 * 0.18), t => 0.5 * env(t, 0.003, 0.03) * Math.sin(2 * Math.PI * 1200 * t));
[500, 700, 900].forEach((f, k) =>
  wav(`${out}/bark_${k + 1}.wav`, 1, 22050, Math.round(22050 * 0.35), t => 0.5 * env(t, 0.01, 0.08) * Math.sin(2 * Math.PI * f * t)));
fs.writeFileSync(out + '/broken.ogg', 'this is not a sound file\n');
const chord = (t, c) => {
  const fade = Math.min(1, t / 0.5);
  return 0.18 * fade * (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * (c ? 277.2 : 329.6) * t) + 0.5 * Math.sin(2 * Math.PI * 440 * t + Math.sin(t * 3)));
};
wav(out + '/song_short.wav', 2, 44100, 44100 * 10, chord);
if (long) wav(out + '/song_3min.wav', 2, 44100, 44100 * 180, chord);
console.log('test files in ' + out + ': ' + fs.readdirSync(out).join(' '));
