import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function Preloader({ onComplete }) {
  const [count, setCount] = useState(0);
  const rootRef = useRef(null);
  const panelTopRef = useRef(null);
  const panelBottomRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const counter = { value: 0 };

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
    });

    if (reduceMotion) {
      setCount(100);
      tl.to({}, { duration: 0.2 }).call(() => onComplete?.());
    } else {
      tl.to(counter, {
        value: 100,
        duration: 2.1,
        ease: "power3.inOut",
        onUpdate: () => setCount(Math.floor(counter.value)),
      })
        .to(
          contentRef.current,
          { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" },
          "+=0.15"
        )
        .to(
          panelTopRef.current,
          { yPercent: -100, duration: 0.9, ease: "power4.inOut" },
          "-=0.05"
        )
        .to(
          panelBottomRef.current,
          { yPercent: 100, duration: 0.9, ease: "power4.inOut" },
          "<"
        )
        .call(() => onComplete?.(), null, "-=0.3");
    }

    return () => tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="preloader" ref={rootRef} aria-hidden="true">
      <div className="preloader-panel preloader-panel-top" ref={panelTopRef}>
        <div className="preloader-content" ref={contentRef}>
          <div className="preloader-eyebrow">
            <span className="preloader-eyebrow-dash" />
            Artifact Journal
          </div>

          <span className="preloader-count">{count}</span>

          <div className="preloader-bar-track">
            <div
              className="preloader-bar-fill"
              style={{ "--progress": `${count}%` }}
            />
          </div>

          <p className="preloader-caption">Compiling the archive…</p>
        </div>
      </div>

      <div
        className="preloader-panel preloader-panel-bottom"
        ref={panelBottomRef}
      />
    </div>
  );
}
