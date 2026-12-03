/* audio.js — WebAudio blips + mute */
let actx = null, muted = false;
function ensureAudio(){ if (!actx){ try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (actx && actx.state === 'suspended') actx.resume(); }
function blip(freq = 440, dur = .09, type = 'triangle', vol = .05){
  if (muted) return;
  try{ ensureAudio(); if (!actx) return; const t = actx.currentTime;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+.015);
    g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t+dur+.04);
  }catch(e){}
}
function arp(notes, gap = 75, vol = .05){ notes.forEach((f,i) => setTimeout(() => blip(f,.14,'triangle',vol), i*gap)); }
const SVG_SOUND_ON  = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
const SVG_SOUND_OFF = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
const muteBtn = $('#muteBtn'), muteSvg = $('#muteSvg');
on(muteBtn,'click', () => {
  muted = !muted;
  muteSvg.innerHTML = muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
  muteBtn.classList.toggle('muted', muted);
  if (!muted) blip(700,.08);
  toast(muted ? 'Sound off' : 'Sound on');
});
