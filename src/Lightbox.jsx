// Full-screen picture viewer for the region galleries and the tour pages' photos.
// Arrow keys, the side buttons or a swipe move between pictures; Escape, the X or a click beside the picture closes it.
// The browser's own <dialog> keeps the keyboard inside the viewer and returns it to the picture you opened.
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// pics: [{ src, caption, place, credit }];  start: which one to open first
export function Lightbox({ pics, start, onClose }) {
  const box = useRef(null), touch = useRef(null); const [i, setI] = useState(start);
  const n = pics.length, p = pics[i]; const go = (d) => setI((x) => (x + d + n) % n);
  const close = () => box.current.close();
  useEffect(() => {
    const root = document.documentElement, before = root.style.overflow;
    box.current.showModal(); root.style.overflow = "hidden"; // the page behind stays where it was
    return () => { root.style.overflow = before; };
  }, []);
  useEffect(() => { [1, -1].forEach((d) => { new Image().src = pics[(i + d + n) % n].src; }); }, [i]); // have the neighbours ready
  const onKey = (e) => { if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); else return; e.preventDefault(); };
  const onTouchEnd = (e) => {
    const a = touch.current, b = e.changedTouches[0]; touch.current = null; if (!a) return;
    const dx = b.clientX - a.x, dy = b.clientY - a.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };
  return (
    <dialog ref={box} className="lbox" aria-label="Photo viewer" onClose={onClose} onKeyDown={onKey}
      onClick={(e) => { if (!e.target.closest("img,button,figcaption")) close(); }}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }} onTouchEnd={onTouchEnd}>
      <figure>
        <img key={p.src} src={p.src} alt={p.caption || p.place || `Photo ${i + 1}`} />
        <figcaption aria-live="polite">
          {p.place && <b className="serif">{p.place}</b>}{p.caption && p.caption !== p.place && <span>{p.caption}</span>}
          <small>{n > 1 && `${i + 1} of ${n}`}{n > 1 && p.credit && " · "}{p.credit}</small>
        </figcaption>
      </figure>
      <button type="button" className="lbtn lbx" onClick={close} aria-label="Close"><X size={24} /></button>
      {n > 1 && <><button type="button" className="lbtn lbprev" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={28} /></button>
        <button type="button" className="lbtn lbnext" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={28} /></button></>}
    </dialog>
  );
}
