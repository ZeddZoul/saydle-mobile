/**
 * How big a line can be set inside a bubble.
 *
 * Short lines are the point of the design — set large, they are the picture. A
 * long one has to step down to stay inside the bubble, and no word may be wider
 * than a row: React Native breaks an over-wide word mid-letter, and "understa /
 * nding" is not something anybody should be asked to say out loud.
 */
const STEPS = [
  [60, 1],
  [85, 0.87],
  [120, 0.74],
  [170, 0.62],
];
const SMALLEST = 0.52;

// The widest a Fraunces SemiBold word runs per letter, as a share of its size.
const LETTER = 0.6;

export function lineSize(text = "", width, max = 47) {
  const step = STEPS.find(([limit]) => text.length <= limit)?.[1] ?? SMALLEST;

  const longest = Math.max(1, ...text.split(/\s+/).map((word) => word.length));
  const size = Math.floor(Math.min(max * step, width / (longest * LETTER)));

  return { fontSize: size, lineHeight: Math.round(size * 1.1) };
}
