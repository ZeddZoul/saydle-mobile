import { lineSize } from "../../theme/lineSize.js";

const PHONE = 390 - 84;
const SMALL_PHONE = 320 - 84;

describe("lineSize", () => {
  it("sets a short line large, and steps a long one down", () => {
    const short = lineSize("I trust my quiet inner knowing.", PHONE).fontSize;
    const long = lineSize("I am allowed to ".repeat(9), PHONE).fontSize;

    expect(short).toBeGreaterThan(40);
    expect(long).toBeLessThan(short);
    expect(long).toBeGreaterThanOrEqual(20);
  });

  it("never sets a word wider than its row, or it would break mid-letter", () => {
    for (const width of [PHONE, SMALL_PHONE]) {
      const word = "extraordinariamente";
      expect(lineSize(word, width).fontSize * word.length * 0.58).toBeLessThanOrEqual(width);
    }
  });

  it("is as large as it is asked to be, never larger", () => {
    expect(lineSize("I begin again.", PHONE, 30).fontSize).toBe(30);
    expect(lineSize("I begin again.", PHONE).fontSize).toBe(47);
  });

  it("survives an empty line", () => {
    expect(lineSize("", PHONE).fontSize).toBeGreaterThan(0);
  });
});
