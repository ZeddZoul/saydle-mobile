/**
 * Affirmation themes — the palette the whole app is rendered in.
 *
 * Every theme is the same idea in different colours: one flat page, one speech
 * bubble holding the line. Components pull everything from the active theme
 * rather than the brand tokens, otherwise a coral avatar strands itself on a
 * green page.
 *
 *   gradient    page colour. Flat on purpose, and still a pair, because the
 *               home-screen widgets are handed a start and an end
 *   ink / sub   primary / secondary type on the page
 *   bubble      the speech bubble, with `onBubble` for everything inside it
 *   bubbleAlt   the second voice, for lists where bubbles alternate
 *   card        the third, and the quiet bubble used while practising
 *   button      the main button and anything selected, with `onButton` for its label
 *   accent      fills and icons: meters, switches, spinners. Never small text —
 *               it is picked to be looked at, not read
 *   surface     translucent card fill that sits on the page
 *   border      hairlines: chip outlines, unfilled dots
 *   danger      destructive actions and error text, legible on THIS page
 *   dark        page is dark, so chrome should sit with it
 */
const light = {
  surface: "rgba(255,255,255,0.6)",
  surfaceStrong: "rgba(255,255,255,0.92)",
  card: "#FFFFFF",
  onButton: "#FFFFFF",
  // A shade below the brand red, which was picked to sit on white and misses
  // 4.5:1 on the tinted pages.
  danger: "#9C2A1E",
  dark: false,
};

const dark = {
  surface: "rgba(255,255,255,0.08)",
  surfaceStrong: "rgba(255,255,255,0.14)",
  // The brand red inverted rather than reused: on Dusk it lands at 1.8:1 and
  // reads as a smudge rather than a warning.
  danger: "#FF9E99",
  dark: true,
};

export const THEMES = [
  {
    slug: "dawn",
    name: "Dawn",
    gradient: ["#FFE9E4", "#FFE9E4"],
    ink: "#38223A",
    sub: "#74536A",
    bubble: "#FF6F61",
    onBubble: "#38223A",
    bubbleAlt: "#DDB9D3",
    button: "#38223A",
    accent: "#FF6F61",
    border: "#D9A9A6",
    ...light,
  },
  {
    slug: "blush",
    name: "Blush",
    gradient: ["#FFF1E6", "#FFF1E6"],
    ink: "#3A2430",
    sub: "#7E545A",
    bubble: "#F2A07F",
    onBubble: "#3A2430",
    bubbleAlt: "#F3C6C9",
    button: "#3A2430",
    accent: "#F2A07F",
    border: "#DDB6A2",
    ...light,
  },
  {
    slug: "sage",
    name: "Sage",
    gradient: ["#EAF1E5", "#EAF1E5"],
    ink: "#26332A",
    sub: "#526455",
    bubble: "#8FBC97",
    onBubble: "#26332A",
    bubbleAlt: "#D3DDA0",
    button: "#26332A",
    accent: "#8FBC97",
    border: "#A8BFA6",
    ...light,
  },
  {
    slug: "sky",
    name: "Sky",
    gradient: ["#E6F0F8", "#E6F0F8"],
    ink: "#1F2E3D",
    sub: "#4C6379",
    bubble: "#86B7DE",
    onBubble: "#1F2E3D",
    bubbleAlt: "#C6C9EE",
    button: "#1F2E3D",
    accent: "#86B7DE",
    border: "#A3BDD2",
    ...light,
  },
  {
    slug: "dusk",
    name: "Dusk",
    gradient: ["#2E1F33", "#2E1F33"],
    ink: "#F6E9EE",
    sub: "#C9AEBE",
    bubble: "#6A4366",
    onBubble: "#FFF1EE",
    bubbleAlt: "#7E4658",
    card: "#46304B",
    button: "#FF8F84",
    onButton: "#2E1F33",
    accent: "#FF8F84",
    border: "#7C5E77",
    ...dark,
  },
  {
    slug: "midnight",
    name: "Midnight",
    gradient: ["#131A26", "#131A26"],
    ink: "#EAF0F7",
    sub: "#A9BACB",
    bubble: "#2F4D70",
    onBubble: "#EAF0F7",
    bubbleAlt: "#46446F",
    card: "#202C3D",
    button: "#7FB2D9",
    onButton: "#131A26",
    accent: "#7FB2D9",
    border: "#3E5570",
    ...dark,
  },
];

export const DEFAULT_THEME = "dawn";

export const THEME_SLUGS = THEMES.map((theme) => theme.slug);

/** Always returns a usable theme — an unknown slug falls back rather than crashing. */
export function getTheme(slug) {
  return THEMES.find((theme) => theme.slug === slug) ?? THEMES[0];
}
