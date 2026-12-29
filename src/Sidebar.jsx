// What the sidebars share (Donate.jsx and SponsorForm.jsx; styles: .dn- in styles.css). They slide in from the right, or fill the screen on a phone.
// Escape, the X, a click beside it or the Back button closes it. The browser's own <dialog> keeps the keyboard inside and returns it to the button that opened it.
import { useEffect, useRef, useState } from "react";

export const SLIDE = 380; // how long a sidebar takes to leave; the same as in styles.css

export function useSidebar(onClose) {
  const box = useRef(null), head = useRef(null), timer = useRef(0); const [leaving, setLeaving] = useState(false);
  // Opening adds a step to the browser's history, so Back on a phone closes the sidebar and not the page
  const shut = () => { if (timer.current) return; setLeaving(true); timer.current = setTimeout(() => { if (box.current.open) box.current.close(); onClose(); }, SLIDE); };
  const leave = () => { if (window.history.state && window.history.state.sidebar) window.history.back(); else shut(); };
  useEffect(() => {
    const root = document.documentElement, bar = window.innerWidth - root.clientWidth, was = [root.style.overflow, document.body.style.paddingRight];
    box.current.showModal(); head.current.focus();
    root.style.overflow = "hidden"; document.body.style.paddingRight = bar ? `${bar}px` : ""; // the page behind stays where it was
    window.history.pushState({ ...window.history.state, sidebar: true }, "");
    window.addEventListener("popstate", shut);
    return () => { window.removeEventListener("popstate", shut); clearTimeout(timer.current); [root.style.overflow, document.body.style.paddingRight] = was; };
  }, []);
  // for the <dialog>; back is what Escape (or Back on Android) does, when that is not simply closing it
  const dialog = (back = leave) => ({
    ref: box, className: `dn${leaving ? " leaving" : ""}`, onCancel: (e) => { e.preventDefault(); back(); },
    onKeyDown: (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } },
    onClose: () => { if (!timer.current) leave(); }, onClick: (e) => { if (e.target === box.current) leave(); },
  });
  return { head, shut, leave, dialog };
}
