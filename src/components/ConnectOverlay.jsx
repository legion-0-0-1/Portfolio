import { useEffect, useRef } from "react";
import gsap from "gsap";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a10 10 0 0 0-3.16 19.5c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.93 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.83-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M7.5 10v7" />
      <circle cx="7.5" cy="7" r="0.6" fill="currentColor" />
      <path d="M12 17v-4.2c0-1.5 1-2.3 2.2-2.3 1.2 0 1.8.8 1.8 2.3V17" />
      <path d="M12 10.5V17" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

const ICONS = {
  mail: MailIcon,
  linkedin: LinkedinIcon,
  instagram: InstagramIcon,
};

/* Swap these for the real handles / URLs. */
const SOCIAL_LINKS = [
  {
    label: "Email",
    value: "legion.webdev@gmail.com",
    href: "mailto:legion.webdev@gmail.com",
    icon: "mail",
  },
  {
    label: "LinkedIn",
    value: "Dilpreet Singh",
    href: "https://www.linkedin.com/in/-dilpreet--singh/",
    icon: "linkedin",
  },
  {
    label: "Instagram",
    value: "@legion.webdev",
    href: "https://www.instagram.com/legion.webdev/",
    icon: "instagram",
  },
];

export default function ConnectOverlay({ onClose }) {
  const backdropRef = useRef(null);
  const modalRef = useRef(null);
  const closing = useRef(false);

  useEffect(() => {
    gsap.set(backdropRef.current, { opacity: 0 });
    gsap.set(modalRef.current, { opacity: 0, y: 24, scale: 0.96 });
    gsap.set(".connect-reveal", { opacity: 0, y: 14 });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.to(backdropRef.current, { opacity: 1, duration: 0.35, ease: "power2.out" })
      .to(modalRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.55 }, "-=0.2")
      .to(
        ".connect-reveal",
        { opacity: 1, y: 0, stagger: 0.06, duration: 0.4 },
        "-=0.3"
      );

    return () => tl.kill();
  }, []);

  const handleClose = (e) => {
    if (e) e.stopPropagation();
    if (closing.current) return;
    closing.current = true;

    const tl = gsap.timeline({ onComplete: onClose });

    tl.to(
      modalRef.current,
      { opacity: 0, y: 16, scale: 0.97, duration: 0.3, ease: "power2.in" },
      0
    ).to(
      backdropRef.current,
      { opacity: 0, duration: 0.3, ease: "power2.in" },
      0.05
    );
  };

  return (
    <div
      ref={backdropRef}
      className="connect-overlay-backdrop"
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        className="connect-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="popup-close-btn connect-close-btn"
          onClick={handleClose}
          aria-label="Close"
        >
          ✕
        </button>

        <span className="connect-kicker connect-reveal">Say Hello</span>

        <h2 className="connect-title connect-reveal">Let's Connect</h2>

        <p className="connect-intro connect-reveal">
          Open to freelance collaborations, interesting problems, and good
          conversations. Reach out on whichever channel works best for you.
        </p>

        <div className="connect-links">
          {SOCIAL_LINKS.map((link) => {
            const Icon = ICONS[link.icon];

            return (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="connect-link connect-reveal"
              >
                <span className="connect-link-icon">
                  <Icon />
                </span>

                <span className="connect-link-text">
                  <span className="connect-link-label">{link.label}</span>
                  <span className="connect-link-value">{link.value}</span>
                </span>

                <span className="connect-link-arrow">→</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
