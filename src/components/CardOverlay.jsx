import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { CardFront } from "./Card";

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function Section({ heading, body, quote, pills }) {
  return (
    <section className={`popup-section reveal ${quote ? "is-quote" : ""}`}>
      <h4>{heading}</h4>

      {pills ? (
        <div className="popup-pill-list">
          {pills.map((item) => (
            <span key={item} className="popup-pill">
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
          {quote ? `"${body}"` : body}
        </p>
      )}
    </section>
  );
}

function Metadata({ heading, metadata }) {
  if (!metadata?.length) return null;

  return (
    <div className="popup-sidebar-block reveal">
      <h3 className="popup-sidebar-heading">{heading}</h3>

      <div className="popup-meta-list">
        {metadata.map((item) => (
          <div key={item.label} className="popup-meta-row">
            <span className="popup-meta-label">{item.label}</span>
            <span className="popup-meta-value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Tags({ tags }) {
  if (!tags?.length) return null;

  return (
    <div className="popup-sidebar-block reveal">
      <h3 className="popup-sidebar-heading">Focus Areas</h3>

      <div className="popup-tags">
        {tags.map((tag) => (
          <span key={tag} className="popup-tag">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CardBack({ content, index, onClose }) {
  const year = new Date().getFullYear();

  return (
    <div className="card-back">

      <header className="popup-topbar">
        <span className="popup-record">
          Record 0{index + 1} // {year}
        </span>

        <button className="popup-close-btn" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </header>

      <div className="popup-body">

        <div className="popup-main-content">

          <span className="popup-kicker reveal">{content.title}</span>

          <h2 className="popup-title reveal">
            {content.subtitle}
          </h2>

          <p className="popup-intro reveal">
            {content.intro}
          </p>

          {content.sections.map((section) => (
            <Section
              key={section.heading}
              heading={section.heading}
              body={section.body}
              quote={section.quote}
              pills={section.pills}
            />
          ))}

        </div>

        <aside className="popup-sidebar">

          <div className="popup-sidebar-top">

            <Metadata
              heading={content.sidebarHeading}
              metadata={content.metadata}
            />

            <Tags tags={content.tags} />

          </div>

          {content.cta && (
            <div className="popup-cta-block reveal">
              <button className="popup-cta-btn">
                {content.cta.label}
                <DownloadIcon />
              </button>

              {content.note && (
                <p className="popup-note">{content.note}</p>
              )}
            </div>
          )}

        </aside>

      </div>

    </div>
  );
}

const FLIP_DURATION = 0.75;

const FLIP_EASE = "power3.inOut";

function getExpandedRect() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const isMobile = vw <= 860;

  let width;
  let height;

  if (isMobile) {
    // Near-fullscreen, no fixed aspect ratio — leaves room for
    // the stacked content instead of squeezing it into a landscape box.
    width = vw * 0.94;
    height = vh * 0.9;
  } else {
    const maxHeight = vh * 0.82;
    const maxWidth = vw * 0.88;

    height = maxHeight;
    width = height * (4 / 3);

    if (width > maxWidth) {
      width = maxWidth;
      height = width * (3 / 4);
    }
  }

  return {
    top: (vh - height) / 2,
    left: (vw - width) / 2,
    width,
    height,
  };
}

export default function CardOverlay({ card, index, startRect, onClose }) {

  const backdropRef = useRef(null);

  const cardRef = useRef(null);

  const flipState = useRef({
    flip: 0,
  });

  const openTl = useRef();

  const closeTl = useRef();

  const closing = useRef(false);

  useEffect(() => {
    if (!cardRef.current || !backdropRef.current) return;

    const cardEl = cardRef.current;
    const backdropEl = backdropRef.current;

    const expanded = getExpandedRect();

    gsap.set(cardEl, {
      top: startRect.top,
      left: startRect.left,
      width: startRect.width,
      height: startRect.height,
      "--flip": 0,
    });

    gsap.set(".reveal", {
      opacity: 0,
      y: 20,
    });

    flipState.current.flip = 0;

    const tl = gsap.timeline({
      defaults: {
        duration: FLIP_DURATION,
        ease: FLIP_EASE,
      },
    });

    openTl.current = tl;

    tl.to(
      backdropEl,
      {
        opacity: 1,
        duration: 0.35,
        ease: "power2.out",
      },
      0
    )

      .to(
        cardEl,
        {
          top: expanded.top,
          left: expanded.left,
          width: expanded.width,
          height: expanded.height,
        },
        0
      )

      .to(
        flipState.current,
        {
          flip: 1,
          onUpdate() {
            cardEl.style.setProperty("--flip", flipState.current.flip);
          },
        },
        0
      )

      .to(
        ".reveal",
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 0.45,
          ease: "power2.out",
        },
        0.55
      );

    return () => {
      tl.kill();
      closeTl.current?.kill();
    };

  }, [card, startRect]);

  const animateClose = useCallback((e) => {

    if (e) e.stopPropagation();

    if (closing.current) return;

    closing.current = true;

    openTl.current?.kill();

    const cardEl = cardRef.current;
    const backdropEl = backdropRef.current;

    const tl = gsap.timeline({

      defaults: {
        duration: FLIP_DURATION,
        ease: FLIP_EASE,
      },

      onComplete() {
        onClose();
      },

    });

    closeTl.current = tl;

    tl.to(
      ".reveal",
      {
        opacity: 0,
        y: 20,
        stagger: 0.03,
        duration: 0.2,
      },
      0
    )

      .to(
        flipState.current,
        {
          flip: 0,
          onUpdate() {
            cardEl.style.setProperty("--flip", flipState.current.flip);
          },
        },
        0
      )

      .to(
        cardEl,
        {
          top: startRect.top,
          left: startRect.left,
          width: startRect.width,
          height: startRect.height,
        },
        0
      )

      .to(
        backdropEl,
        {
          opacity: 0,
          duration: 0.35,
          ease: "power2.in",
        },
        FLIP_DURATION - 0.35
      );

  }, [onClose, startRect]);

  if (!card) return null;

  return (
    <div
      ref={backdropRef}
      className="card-overlay-backdrop active"
      style={{ opacity: 0 }}
      onClick={animateClose}
    >
      <div
        ref={cardRef}
        className="flipping-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flipping-card-inner">

          <div className="flip-face flip-face-front">

            <CardFront
              preview={card.preview}
              kicker={card.kicker}
              icon={card.icon}
              index={index}
              openLabel={card.content?.openLabel}
            />

          </div>

          <div className="flip-face flip-face-back">

            <CardBack
              content={card.content}
              index={index}
              onClose={animateClose}
            />

          </div>

        </div>
      </div>
    </div>
  );
}
