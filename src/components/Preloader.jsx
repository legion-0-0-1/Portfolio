import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

export default function Preloader({ onComplete, targetRefs }) {
  const [count, setCount] = useState(0);

  const panelTopRef = useRef(null);
  const panelBottomRef = useRef(null);
  const metaRef = useRef(null);
  const letterDRef = useRef(null);
  const letterSRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const counter = { value: 0 };

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
    });

    const flyLettersHome = () => {
      const dTarget = targetRefs?.d?.current;
      const sTarget = targetRefs?.s?.current;

      if (dTarget && letterDRef.current) {
        Flip.fit(letterDRef.current, dTarget, {
          duration: 0.9,
          ease: "power4.inOut",
          scale: true,
          absolute: true,
        });
      }

      if (sTarget && letterSRef.current) {
        Flip.fit(letterSRef.current, sTarget, {
          duration: 0.9,
          ease: "power4.inOut",
          scale: true,
          absolute: true,
        });
      }
    };

    if (reduceMotion) {
      setCount(100);
      tl.to({}, { duration: 0.15 }).call(() => onComplete?.());
    } else {
      tl.to(counter, {
        value: 100,
        duration: 2.1,
        ease: "power3.inOut",
        onUpdate: () => setCount(Math.floor(counter.value)),
      })
        .to(
          metaRef.current,
          { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" },
          "+=0.15"
        )
        .call(flyLettersHome, null, "-=0.05")
        .to(
          panelTopRef.current,
          { yPercent: -100, duration: 0.9, ease: "power4.inOut" },
          "<"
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
    <div className="preloader" aria-hidden="true">
      <div className="preloader-panel preloader-panel-top" ref={panelTopRef} />
      <div
        className="preloader-panel preloader-panel-bottom"
        ref={panelBottomRef}
      />

      <div className="preloader-content">
        <div className="preloader-monogram">
          <span className="preloader-letter" ref={letterDRef}>
            D
          </span>
          <span className="preloader-letter" ref={letterSRef}>
            S
          </span>
        </div>

        <div className="preloader-meta" ref={metaRef}>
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
    </div>
  );
}
