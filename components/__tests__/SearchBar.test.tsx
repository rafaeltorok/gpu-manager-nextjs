import { describe, test, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Component
import SearchBar from "../SearchBar";

// Global variables
let user: ReturnType<typeof userEvent.setup>;

// Mock the Next.js router
const navigationMock = vi.hoisted(() => {
  return {
    // Mock only the necessary Next.js router values
    useRouter: vi.fn(() => ({ replace: vi.fn() })),
    usePathname: vi.fn(),
    useSearchParams: vi.fn(() => new URLSearchParams()),
  };
})

vi.mock('next/navigation', () => ({
  ...navigationMock,
}));

// Tests
describe("the SearchBar component", () => {
  beforeEach(() => {
    // Setup the user event
    user = userEvent.setup();
  });

  test("the search input field should be rendered", () => {
    // Render the component
    render(<SearchBar />);

    // Assert the search bar input field is present
    expect(screen.getByRole("searchbox", { name: /search bar/i })).toBeInTheDocument();
  });

  test("the input field can be typed on", async () => {
    const searchTerm = "search term";

    // Render the component
    render(<SearchBar />);

    // Enter a search term on the input field
    await user.type(screen.getByRole("searchbox", { name: /search bar/i }), searchTerm);

    // Assert the search bar can be typed on
    expect(screen.getByRole("searchbox", { name: /search bar/i })).toHaveValue(searchTerm);
  });

  test("initializes the search input from the query search params", () => {
    // Mock the search query param
    navigationMock.useSearchParams.mockReturnValue(
      new URLSearchParams("query=rtx+3060"),
    );

    // Render the component
    render(<SearchBar />);

    // Assert the search bar can be typed on
    expect(screen.getByRole("searchbox", { name: /search bar/i })).toHaveValue("rtx 3060");
  });
});
