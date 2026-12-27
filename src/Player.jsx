import { useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { site } from "./content/site.js";

const BARS = 64;
// The sound-wave shape is decoration (not measured from the recording). Each episode gets its own.
const wave = (seed) => Array.from({ length: BARS }, (_, i) =>
  28 + Math.round(72 * Math.abs(Math.sin(i * 0.37 + seed) * 0.6 + Math.sin(i * 1.91 + seed * 3) * 0.4)));
const clock = (s) => {
  if (!Number.isFinite(s)) return "--:--";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`;
};
const SPEEDS = [1, 1.25, 1.5, 2];

export const toggle = (a) => { if (!a) return; if (a.paused) a.play().catch(() => {}); else a.pause(); };

// The Podcast page's own player. audioRef and playing live in the page, so the episode list can control it too.
export function Player({ episode, date, audioRef, playing, setPlaying }) {
  const [t, setT] = useState(0); const [len, setLen] = useState(NaN); const [speed, setSpeed] = useState(1);
  const [wait, setWait] = useState(false); const [failed, setFailed] = useState(false);
  const done = len ? t / len : 0;
  const jump = (s) => { const a = audioRef.current; a.currentTime = Math.max(0, Math.min(a.duration || 0, a.currentTime + s)); };
  const faster = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    audioRef.current.defaultPlaybackRate = audioRef.current.playbackRate = next; setSpeed(next);
  };
  return (
    <div className={`pcard${playing ? " live" : ""}`} role="region" aria-label="Podcast player">
      <audio ref={audioRef} preload="none" src={episode.audio}
        onPlay={(e) => { document.querySelectorAll("audio").forEach((o) => o !== e.target && o.pause()); setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)}
        onWaiting={() => setWait(true)} onPlaying={() => setWait(false)} onCanPlay={() => setWait(false)}
        onEmptied={() => { setT(0); setLen(NaN); setPlaying(false); setWait(false); setFailed(false); }}
        onTimeUpdate={(e) => setT(e.target.currentTime)} onDurationChange={(e) => setLen(e.target.duration)}
        onError={() => { setFailed(true); setWait(false); setPlaying(false); }} />

      <div className="pcover"><img src={site.logo} alt="History for the Curious podcasts" /></div>

      <div className="pinfo">
        <p className="ptag"><span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
          {playing ? "Now playing" : "Listen to"}{episode.n ? ` · Episode ${episode.n}` : ""}{date ? ` · ${date}` : ""}</p>
        <h3 className="serif">{episode.title}</h3>
      </div>

      <div className="pdeck">
        <div className="pwave">
          <input type="range" min="0" max={len || 0} step="1" value={t} disabled={!len} aria-label="Position in episode"
            aria-valuetext={`${clock(t)} of ${clock(len)}`} onChange={(e) => { audioRef.current.currentTime = +e.target.value; setT(+e.target.value); }} />
          <div aria-hidden="true">{wave(episode.n || 1).map((h, i) => <i key={i} className={i / BARS < done ? "on" : ""} style={{ height: `${h}%` }} />)}</div>
        </div>
        <p className="ptimes"><span>{clock(t)}</span><span>{clock(len)}</span></p>

        <div className="pctrls">
          <button className="pspeed" onClick={faster} aria-label={`Playback speed ${speed} times. Change speed`}>{speed}×</button>
          <button className="pskip" onClick={() => jump(-15)} disabled={!len} aria-label="Back 15 seconds"><RotateCcw size={30} /><small>15</small></button>
          <button className={`pplay${wait ? " wait" : ""}`} onClick={() => toggle(audioRef.current)} aria-label={playing ? "Pause" : "Play episode"}>
            {playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="nudge" />}</button>
          <button className="pskip" onClick={() => jump(30)} disabled={!len} aria-label="Forward 30 seconds"><RotateCw size={30} /><small>30</small></button>
          <span aria-hidden="true" />
        </div>
        {failed && <p className="perr" role="alert">This episode would not load. <a href={episode.link} target="_blank" rel="noopener noreferrer">Listen on Podbean</a></p>}
      </div>
    </div>
  );
}

// A small, quiet player for single recordings (Lectures page): play button, title, slim gold progress line, time.
// Starting one recording pauses any other that is playing.
// logo = show the coloured logo box beside it (header dropdown).
// preload="none" loads nothing until play is pressed; "sub" (e.g. the date) shows until the length is known.
export function MiniPlayer({ title, src, sub, logo, preload = "metadata" }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false); const [t, setT] = useState(0); const [len, setLen] = useState(NaN);
  const [failed, setFailed] = useState(false);
  const play = () => {
    const a = ref.current; if (!a) return;
    if (a.paused) { document.querySelectorAll("audio").forEach((o) => o !== a && o.pause()); a.play().catch(() => setFailed(true)); } else a.pause();
  };
  const seek = (e) => { const a = ref.current; if (a && Number.isFinite(a.duration)) a.currentTime = (Number(e.target.value) / 1000) * a.duration; };
  return (
    <div className={`mini${playing ? " on" : ""}`}>
      <audio ref={ref} preload={preload} src={src} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setT(e.target.currentTime)} onLoadedMetadata={(e) => setLen(e.target.duration)} onError={() => setFailed(true)} />
      {logo && <span className="brandpic" aria-hidden="true"><img src={site.logo} alt="" /></span>}
      <button type="button" className="mplay" onClick={play} aria-label={`${playing ? "Pause" : "Play"}: ${title}`}>
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="nudge" />}</button>
      <div className="mbody">
        <span className="mtitle">{title}</span>
        {failed ? <span className="mtime">This recording could not be loaded.</span>
          : sub && !playing && !Number.isFinite(len) ? <span className="mtime">{sub}</span>
          : <div className="mline">
            <input type="range" min="0" max="1000" step="1" value={len ? Math.round((t / len) * 1000) : 0} onChange={seek}
              aria-label={`Position in ${title}`} style={{ "--p": `${len ? (t / len) * 100 : 0}%` }} disabled={!Number.isFinite(len)} />
            <span className="mtime">{clock(t)} / {clock(len)}</span>
          </div>}
      </div>
    </div>
  );
}
