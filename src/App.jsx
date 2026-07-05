import { useEffect, useRef, useState } from "react";
import Card from "./components/Card";
import CardOverlay from "./components/CardOverlay";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import portrait from "./assets/portrait.png";
import "./App.css";

const INITIAL_CARDS = [
  {
    id: "learning",
    kicker: "SKILLS",
    icon: "book",

    preview: {
      category: "Learning",
      title: "Always Learning",
      description:
        "Formal education laid the foundation. Curiosity keeps the journey going.",
    },

    content: {
      title: "Learning & Growth",

      subtitle: "Building knowledge one challenge at a time.",

      intro:
        "University introduced me to computer science, but building real software is where I discovered how much there is to learn. Every project teaches something new, whether it's writing cleaner code, improving user experience, or understanding how products are built.",

      sections: [
        {
          heading: "Education",
          body:
            "Bachelor of Science (Information Technology)\nLovely Professional University\n2023 — 2026",
        },
        {
          heading: "Beyond the Classroom",
          body:
            "Most of my growth has happened outside lectures—building Shopify themes, experimenting with React and GSAP, learning AI-assisted development, and constantly exploring better engineering practices.",
        },
        {
          heading: "Mindset",
          body: "Learning isn't something I finish. It's something I do every day.",
          quote: true,
        },
      ],

      sidebarHeading: "Education",

      metadata: [
        { label: "Degree", value: "B.Sc. Information Technology" },
        { label: "University", value: "Lovely Professional University" },
        { label: "Duration", value: "2023 — 2026" },
      ],

      tags: ["Computer Science", "Problem Solving", "Continuous Learning", "Self Taught"],

      cta: { label: "Download Resume" },
      note: "Full academic transcript available on request.",
    },
  },

  {
    id: "journey",
    kicker: "PATH",
    icon: "map",

    preview: {
      category: "Journey",
      title: "Professional Journey",
      description:
        "Real projects, real clients, and continuous growth as a developer.",
    },

    content: {
      title: "Professional Journey",

      subtitle: "Turning curiosity into real-world impact.",

      intro:
        "The transition from learning to building happened when I began solving real business problems. Every project reinforced the importance of writing maintainable code, communicating clearly, and shipping solutions that genuinely help people.",

      sections: [
        {
          heading: "Current Role",
          body: "Shopify Developer\nSamvestor\nJune 2025 — Present",
        },
        {
          heading: "What I Do",
          body:
            "Design and develop Shopify storefronts, implement custom Liquid sections, improve theme architecture, optimize performance, and use AI-assisted workflows to accelerate development while maintaining code quality.",
        },
        {
          heading: "What I Value",
          body: "Simple architecture. Fast websites. Thoughtful user experiences. Long-term maintainability.",
          quote: true,
        },
      ],

      sidebarHeading: "Experience",

      metadata: [
        { label: "Role", value: "Shopify Developer" },
        { label: "Company", value: "Samvestor" },
        { label: "Since", value: "June 2025" },
      ],

      tags: ["HTML", "CSS", "JavaScript", "Liquid", "JSON", "Shopify", "Prompt Engineering"],

      cta: { label: "View Live Projects" },
      note: "Case studies shared privately on request.",
    },
  },

  {
    id: "craft",
    kicker: "DETAIL",
    icon: "compass",

    preview: {
      category: "Craft",
      title: "Craft & Toolkit",
      description:
        "The technologies I use are constantly evolving. The mindset behind them isn't.",
    },

    content: {
      title: "Craft & Toolkit",

      subtitle: "Building products with engineering, design, and AI.",

      intro:
        "Technology changes constantly, so I focus less on mastering a single tool and more on understanding how to solve problems. Every new framework, language, or AI workflow simply becomes another way to build better products.",

      sections: [
        { heading: "Frontend", body: "HTML\nCSS\nJavaScript\nReact\nGSAP" },
        { heading: "Development", body: "Shopify\nGit\nGitHub\nVS Code" },
        {
          heading: "Creative",
          body: "Figma\nPrompt Engineering\nChatGPT\nClaude\nCursor",
        },
      ],

      sidebarHeading: "Toolkit",

      metadata: [
        { label: "Focus", value: "Frontend Engineering" },
        { label: "Workflow", value: "AI Assisted" },
        { label: "Philosophy", value: "Build. Learn. Improve." },
      ],

      tags: ["React", "GSAP", "Shopify", "JavaScript", "Python", "Git", "Figma", "AI"],

      cta: { label: "See Full Stack" },
      note: "Toolset evolves constantly — this list is never final.",
    },
  },

  {
    id: "next",
    kicker: "FUTURE",
    icon: "rocket",

    preview: {
      category: "Next",
      title: "What's Next",
      description:
        "Still early in the journey. Always building the next chapter.",
    },

    content: {
      title: "What's Next",

      subtitle: "The best work is still ahead.",

      intro:
        "Rather than filling this portfolio with unfinished ideas, I'd rather spend my time building them. This section reflects the direction I'm heading rather than trying to impress with placeholders.",

      sections: [
        {
          heading: "Currently Exploring",
          body:
            "Advanced Shopify experiences\nAI-powered workflows\nInteractive UI engineering\nAutomation systems",
        },
        {
          heading: "Building Towards",
          body: "Products that combine thoughtful design, reliable engineering, and practical automation.",
        },
        {
          heading: "Looking For",
          body: "Freelance collaborations.\nCreative partnerships.\nInteresting problems worth solving.",
          quote: true,
        },
      ],

      sidebarHeading: "Status",

      metadata: [
        { label: "Status", value: "Always Building" },
        { label: "Available", value: "Freelance" },
        { label: "Collaboration", value: "Open" },
      ],

      tags: ["Automation", "Products", "Startups", "AI", "Ideas", "Future"],

      cta: { label: "Get In Touch" },
      note: "Currently taking on select freelance projects.",
      openLabel: "Stay Tuned",
    },
  },
];

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4.5" width="18" height="3.5" rx="1" />
      <rect x="3" y="10.25" width="18" height="3.5" rx="1" />
      <rect x="3" y="16" width="18" height="3.5" rx="1" />
    </svg>
  );
}

function App() {
  const [cards] = useState(INITIAL_CARDS);
  const [layout, setLayout] = useState("grid");

  const [activeCardId, setActiveCardId] = useState(null);
  const [activeCardRect, setActiveCardRect] = useState(null);
  const [hiddenCardId, setHiddenCardId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cardElementRefs = useRef({});

  useEffect(() => {
    document.body.classList.toggle("no-scroll", isLoading || isMobileMenuOpen);
    return () => document.body.classList.remove("no-scroll");
  }, [isLoading, isMobileMenuOpen]);

  const handleCardClick = (id, rect) => {
    setActiveCardId(id);
    setActiveCardRect(rect);
    setHiddenCardId(id);
  };

  const handleNavClick = (id, e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    setIsMobileMenuOpen(false);
    setHiddenCardId(null);
    setActiveCardId(id);
    setActiveCardRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  };

  const handleCardClose = () => {
    setActiveCardId(null);
    setActiveCardRect(null);
    setHiddenCardId(null);
  };

  const activeIndex = cards.findIndex((card) => card.id === activeCardId);
  const activeCard = activeIndex >= 0 ? cards[activeIndex] : null;

  return (
    <>
      <div className="grain-overlay" />
      <CustomCursor />

      {isLoading && (
        <Preloader onComplete={() => setIsLoading(false)} />
      )}

      <nav className="portfolio-nav">

        <button
          className="portfolio-brand"
          onClick={(e) => handleNavClick(cards[0].id, e)}
        >
          <img src={portrait} alt="Portrait" className="brand-mark" />
        </button>

        <div className="portfolio-nav-links">

          {cards.map((card) => (
            <button
              key={card.id}
              className={`portfolio-nav-link ${
                activeCardId === card.id ? "active" : ""
              }`}
              onClick={(e) => handleNavClick(card.id, e)}
            >
              {card.preview.category}
            </button>
          ))}

        </div>

        <div className="portfolio-nav-right">

          <button
            className="portfolio-status"
            onClick={(e) => handleNavClick("next", e)}
          >
            <span className="status-dot" />
            Available for Freelance
          </button>

          <button
            className={`hamburger-btn ${isMobileMenuOpen ? "is-open" : ""}`}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span />
            <span />
            <span />
          </button>

        </div>

      </nav>

      <div
        className={`mobile-nav-backdrop ${isMobileMenuOpen ? "is-open" : ""}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      <div className={`mobile-nav-panel ${isMobileMenuOpen ? "is-open" : ""}`}>

        {cards.map((card) => (
          <button
            key={card.id}
            className={`mobile-nav-link ${
              activeCardId === card.id ? "active" : ""
            }`}
            onClick={(e) => handleNavClick(card.id, e)}
          >
            {card.preview.category}
          </button>
        ))}

        <button
          className="mobile-nav-status"
          onClick={(e) => handleNavClick("next", e)}
        >
          <span className="status-dot" />
          Available for Freelance
        </button>

      </div>

      <header className="hero-section">

        <div className="hero-content">

          <div className="hero-label">
            <span className="hero-label-dash" />
            Portfolio Archive
          </div>

          <h1 className="hero-title">
            Building interfaces with <em>crafted</em> intuition.
          </h1>

          <p className="hero-subtitle">
            I'm a Shopify developer and frontend engineer, currently deep in
            React, GSAP, and the transition into full-time freelancing. This
            is a running record of how I learn, build, and grow.
          </p>

          <a href="#work" className="hero-cta">
            Explore The Work
          </a>

        </div>

        <div className="hero-visual">
          <img src={portrait} alt="Portrait" className="hero-visual-photo" />

          <div className="hero-visual-tag">
            <span className="status-dot" />
            Available for collaboration
          </div>
        </div>

      </header>

      <section className="section-header" id="work">

        <div>
          <h2>Selected Chapters</h2>
          <p>Four snapshots of how I think, build, and grow as a developer.</p>
        </div>

        <div className="view-toggle">
          <button
            className={layout === "grid" ? "active" : ""}
            onClick={() => setLayout("grid")}
            aria-label="Grid view"
          >
            <GridIcon />
          </button>

          <button
            className={layout === "list" ? "active" : ""}
            onClick={() => setLayout("list")}
            aria-label="List view"
          >
            <ListIcon />
          </button>
        </div>

      </section>

      <main className={`portfolio-grid ${layout === "list" ? "is-list" : ""}`}>

        {cards.map((card, index) => (

          <Card
            key={card.id}
            card={card}
            index={index}
            isHidden={hiddenCardId === card.id}
            isActive={activeCardId === card.id}
            onClick={handleCardClick}
            onElement={(el) => {
              if (el) cardElementRefs.current[card.id] = el;
              else delete cardElementRefs.current[card.id];
            }}
          />

        ))}

      </main>

      {activeCard && activeCardRect && (

        <CardOverlay
          card={activeCard}
          index={activeIndex}
          startRect={activeCardRect}
          onClose={handleCardClose}
        />

      )}

    </>
  );
}

export default App;
