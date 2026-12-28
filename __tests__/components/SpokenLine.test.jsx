import { render } from "@testing-library/react-native";
import SpokenLine from "../../components/SpokenLine.jsx";

const INK = "#112233";

describe("SpokenLine", () => {
  it("shows the whole line lit when nobody is reporting progress", async () => {
    // Some voices never say where they are. A greyed-out sentence would look
    // broken; a plain one does not.
    const { findByText } = await render(<SpokenLine text="I begin again." color={INK} />);
    expect(await findByText("I begin again.")).toBeTruthy();
  });

  it("lights the words that have been said, and only those", async () => {
    const { findByText } = await render(
      <SpokenLine text="I begin again." color={INK} progress={0.4} />,
    );

    expect((await findByText("begin")).props.style.color).toBe(INK);
    expect((await findByText("again.")).props.style.color).not.toBe(INK);
  });

  it("is still one sentence to a screen reader", async () => {
    const { findByLabelText } = await render(
      <SpokenLine text="I begin again." color={INK} progress={0.4} />,
    );
    expect(await findByLabelText("I begin again.")).toBeTruthy();
  });
});
