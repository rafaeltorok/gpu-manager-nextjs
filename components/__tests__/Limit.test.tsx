import { describe, test, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import navigationMock from "./test-utils/navigationMock";

// Component
import Limit from "../Limit";

// Global variables
let user: ReturnType<typeof userEvent.setup>;

// Mocks
vi.mock("next/navigation", () => ({
  ...navigationMock,
}));

// Tests
describe("the Limit component", () => {
  beforeEach(() => {
    // Setup the user event
    user = userEvent.setup();

    // Reset the mocks before each test
    vi.resetAllMocks();
  });

  test("the items per page selector should be rendered", () => {
    // Render the component
    render(<Limit />);

    // Assert the selector is correctly rendered
    expect(
      screen.getByRole("combobox", { name: /limit selector/i }),
    ).toBeInTheDocument();
  });

  test("the default value should be selected at the first render", async () => {
    // Render the component
    render(<Limit />);

    // Assert the correct default value is the one currently selected
    expect(
      screen.getByRole("combobox", { name: /limit selector/i }),
    ).toHaveValue("8");
  });

  test("initializes the limit value from the query search params", () => {
    // Mock the search query param
    navigationMock.useSearchParams.mockReturnValue(
      new URLSearchParams("limit=3"),
    );

    // Render the component
    render(<Limit />);

    // Assert the search bar can be typed on
    expect(
      screen.getByRole("combobox", { name: /limit selector/i }),
    ).toHaveValue("3");
  });

  test("a limit option can be selected", async () => {
    // Render the component
    render(<Limit />);

    // Select an option
    const selector = screen.getByRole("combobox", { name: /limit selector/i });
    await user.selectOptions(selector, "3");

    // Assert it has been correctly selected
    expect(selector).toHaveValue("3");
  });

  test("all the available limit options should be present", async () => {
    // Render the component
    render(<Limit />);

    // Open the selector element
    const selector = screen.getByRole("combobox", { name: /limit selector/i });
    await user.click(selector);

    // Assert all of the options are present
    const options = screen.getAllByTestId("limit-option");

    expect(options[0]).toHaveValue("3");
    expect(options[1]).toHaveValue("4");
    expect(options[2]).toHaveValue("5");
    expect(options[3]).toHaveValue("6");
    expect(options[4]).toHaveValue("7");
    expect(options[5]).toHaveValue("8");
    expect(options[6]).toHaveValue("9");
    expect(options[7]).toHaveValue("10");
  });
});
