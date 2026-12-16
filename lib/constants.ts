import { PROJECTS, projectName } from "./projects";

export type PaletteItem =
  | { label: string; hint: string; type: "view"; value: string }
  | { label: string; hint: string; type: "external"; value: string }
  | { label: string; hint: string; type: "action"; value: "toggle-sound" };

export type ContactLink = {
  label: string;
  /** Text shown for the link */
  display: string;
  href: string;
  type: "mailto" | "url";
};

export const EMAIL = "legion.webdev@gmail.com";

export const LOCATION = "India";

export const NAV_ITEMS = [
  { href: "/", label: "Home", num: "01" },
  { href: "/about", label: "About", num: "02" },
  { href: "/work", label: "Work", num: "03" },
  { href: "/services", label: "Services", num: "04" },
  { href: "/contact", label: "Contact", num: "05" },
];

export const PALETTE_ITEMS: PaletteItem[] = [
  { label: "Home", hint: "View", type: "view", value: "/" },
  { label: "About", hint: "View", type: "view", value: "/about" },
  { label: "Work", hint: "View", type: "view", value: "/work" },
  { label: "Services", hint: "View", type: "view", value: "/services" },
  { label: "Contact", hint: "View", type: "view", value: "/contact" },
  { label: "Email me", hint: "Link", type: "external", value: `mailto:${EMAIL}` },
  { label: "GitHub", hint: "Link", type: "external", value: "https://github.com/legion-0-0-1" },
  { label: "LinkedIn", hint: "Link", type: "external", value: "https://www.linkedin.com/in/-dilpreet--singh/" },
  ...PROJECTS.map((p) => ({
    label: projectName(p),
    hint: "Project",
    type: "external" as const,
    value: p.live,
  })),
  { label: "Toggle sound", hint: "Action", type: "action", value: "toggle-sound" },
];

export const CONTACT_LINKS: ContactLink[] = [
  { label: "Email", display: EMAIL, href: `mailto:${EMAIL}`, type: "mailto" },
  { label: "GitHub", display: "@legion-0-0-1", href: "https://github.com/legion-0-0-1", type: "url" },
  { label: "LinkedIn", display: "Dilpreet Singh", href: "https://www.linkedin.com/in/-dilpreet--singh/", type: "url" },
];

export const STATUS_MESSAGES: string[] = [
  "Building interfaces",
  "Breaking pixel grids",
  "Shipping code",
  "Designing in the browser",
  "Exploring the web",
];