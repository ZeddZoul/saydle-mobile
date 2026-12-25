import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import ReportButton from "../../components/ReportButton.jsx";

const mockClient = { reportAffirmation: jest.fn(async () => null) };
const mockToast = { success: jest.fn(), error: jest.fn() };

jest.mock("../../contexts/AuthContext.jsx", () => ({
  useAuth: () => ({ client: mockClient }),
}));
jest.mock("../../contexts/ToastContext.jsx", () => ({ useToast: () => mockToast }));

const LINE = { id: "a1", text: "I can begin again.", source: "generated" };

/** Taps the flag and hands back the buttons the system alert offered. */
const open = async (affirmation = LINE) => {
  const view = await render(<ReportButton affirmation={affirmation} color="#000" />);
  await fireEvent.press(view.getByLabelText("Report this affirmation"));
  return Alert.alert.mock.calls[0][2];
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
});

describe("ReportButton", () => {
  it("asks before it sends anything", async () => {
    await open();
    expect(mockClient.reportAffirmation).not.toHaveBeenCalled();
  });

  it("sends the line and says so", async () => {
    const buttons = await open();
    buttons.find((b) => b.text === "Report").onPress();

    await waitFor(() => expect(mockToast.success).toHaveBeenCalled());
    expect(mockClient.reportAffirmation).toHaveBeenCalledWith("a1");
  });

  it("does not claim a report that failed", async () => {
    mockClient.reportAffirmation.mockRejectedValueOnce(new Error("offline"));
    const buttons = await open();
    buttons.find((b) => b.text === "Report").onPress();

    await waitFor(() => expect(mockToast.error).toHaveBeenCalled());
    expect(mockToast.success).not.toHaveBeenCalled();
  });

  it("is absent on the reader's own words", async () => {
    const view = await render(
      <ReportButton affirmation={{ ...LINE, source: "custom" }} color="#000" />,
    );
    expect(view.queryByTestId("report-line")).toBeNull();
  });
});
