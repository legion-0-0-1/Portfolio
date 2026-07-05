import { useRef } from "react";

const ICONS = {
  book: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5V4.5Z" />
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    </svg>
  ),
  map: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2Z" />
      <path d="M9 3v16" />
      <path d="M15 5v16" />
    </svg>
  ),
  compass: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="m14.5 9.5-2 5-5 2 2-5 5-2Z" />
    </svg>
  ),
  rocket: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c2.5 2 4 5 4 8 0 2-.5 3.5-1.5 5L12 22l-2.5-7C8.5 13.5 8 12 8 10c0-3 1.5-6 4-8Z" />
      <circle cx="12" cy="9.5" r="1.4" />
      <path d="M8.5 15 5 17l1-4" />
      <path d="M15.5 15 19 17l-1-4" />
    </svg>
  ),
};

export function CardFront({
  preview,
  kicker,
  icon,
  index,
  openLabel = "Read Entry",
}) {
  const label = `0${index + 1} / ${kicker}`;

  return (
    <div className="card-front">

      <div className="card-top-row">
        <span className="card-index">{label}</span>
        <span className="card-icon-box">{ICONS[icon]}</span>
      </div>

      <div className="card-bottom">

        <h2 className="card-title">
          {preview.title}
        </h2>

        <p className="card-desc">
          {preview.description}
        </p>

        <div className="card-divider" />

        <span className="card-open">
          {openLabel} <span className="card-open-arrow">→</span>
        </span>

      </div>
    </div>
  );
}

export default function Card({
  card,
  index,
  onClick,
  isHidden,
  isActive,
  onElement,
}) {
  const cardRef = useRef(null);

  const setRef = (node) => {
    cardRef.current = node;

    if (onElement) {
      onElement(node);
    }
  };

  const handleClick = () => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();

    onClick(card.id, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <article
      ref={setRef}
      className={[
        "portfolio-card-placeholder",
        isHidden ? "hidden-source" : "",
        isActive ? "active-source" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={handleClick}
    >
      <div className="card-aspect-ratio">

        <CardFront
          preview={card.preview}
          kicker={card.kicker}
          icon={card.icon}
          index={index}
          openLabel={card.content?.openLabel}
        />

      </div>
    </article>
  );
}
