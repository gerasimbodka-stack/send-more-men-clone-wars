(() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  const master = context.createGain();
  let volume = 0.55;
  let muted = false;
  try {
    volume = Number(localStorage.getItem('bsim-music2') ?? volume);
    muted = localStorage.getItem('bsim-music-mute') === '1';
  } catch {}
  if (!Number.isFinite(volume)) volume = 0.55;
  volume = Math.max(0, Math.min(1, volume));
  master.gain.value = muted ? 0 : 0.28 * (volume <= 2 / 3 ? 1.5 * volume : 1 + 6.48 * (volume - 2 / 3));
  master.connect(context.destination);
  context.resume().catch(() => {});

  const file = 'music/bfsim-hype-smm_hype-seed990101.ogg';
  const track = fetch(file).then(response => {
    if (!response.ok) throw new Error('Startup music: ' + response.status);
    return response.arrayBuffer();
  }).then(bytes => context.decodeAudioData(bytes)).then(buffer => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(master);
    const start = context.currentTime + 0.02;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(1, start + 0.12);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start(start);
    return { s: source, g: gain, end: start + buffer.duration };
  }).catch(() => null);

  window.__cwStartupMusic = {
    context,
    file,
    track,
    handoff(destination) {
      master.disconnect();
      master.gain.value = 1;
      master.connect(destination);
    }
  };
})();
