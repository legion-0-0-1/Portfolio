import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  "a, button, [role='button'], input, textarea, select, .portfolio-card-placeholder, .popup-tag";

export default function CustomCursor() {
  const dotRef = useRef(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || reduceMotion) return;

    document.body.classList.add("hide-native-cursor");

    const dot = dotRef.current;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const over = (e) => {
      if (e.target.closest?.(INTERACTIVE_SELECTOR)) {
        dot.classList.add("is-hover");
      }
    };

    const out = (e) => {
      if (e.target.closest?.(INTERACTIVE_SELECTOR)) {
        dot.classList.remove("is-hover");
      }
    };

    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", over);
    document.addEventListener("mouseout", out);

    return () => {
      document.body.classList.remove("hide-native-cursor");
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", over);
      document.removeEventListener("mouseout", out);
    };
  }, []);

  return <div className="custom-cursor" ref={dotRef} />;
}
