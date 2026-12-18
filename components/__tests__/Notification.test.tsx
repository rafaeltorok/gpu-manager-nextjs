import { describe, test, expect, beforeAll, beforeEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Component
import Notification from "../Notification";

// Constants
let user: ReturnType<typeof userEvent.setup>;

// Tests
describe("the Notification component", () => {
  beforeAll(() => {
    // Mock the dialog element implementation to open and close it
    HTMLDialogElement.prototype.show = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    });
  });

  beforeEach(() => {
    // Reset all mocks before each test
    vi.resetAllMocks();
  });

  describe("basic component rendering", () => {
    test("the component should be hidden when the showMessage boolean is set to false", () => {
      // Render the component
      render(
        <Notification
          showMessage={false}
          message="Test"
        />
      );

      // Confirm the element is hidden
      expect(screen.queryByRole("dialog", { name: /notification dialog/i })).not.toBeInTheDocument();
    });

    test("the component should be displayed when the showMessage boolean is set to true", () => {
      // Render the component
      render(
        <Notification
          showMessage={true}
          message="Test"
        />
      );

      // Confirm the element is being displayed on the page
      const dialog = screen.getByRole("dialog", { name: /notification dialog/i });
      expect(dialog).toBeInTheDocument();
      expect(within(dialog).getByText(/test/i)).toBeInTheDocument();
    });

    test("re-rendering the component with a false showMessage value, should close the modal", () => {
      // Render the component
      const { rerender } = render(
        <Notification showMessage={true} />
      );

      // Confirm the dialog is open
      expect(screen.getByRole("dialog", { name: /notification dialog/i })).toBeInTheDocument();

      // Re-render the component with a false showMessage value
      rerender(<Notification showMessage={false} />);

      // Confirm the dialog has been closed
      expect(screen.queryByRole("dialog", { name: /notification dialog/i })).not.toBeInTheDocument();
    });

    test("the component should not be closed when entering the Esc key", async () => {
      // Setup the user event
      user = userEvent.setup();

      // Render the component
      render(<Notification showMessage={true} />);

      // Confirm the element is being displayed on the page
      expect(screen.getByRole("dialog", { name: /notification dialog/i })).toBeInTheDocument();
      
      // Press the Esc key
      await user.keyboard("Escape");

      // Confirm the element is still present
      expect(screen.getByRole("dialog", { name: /notification dialog/i })).toBeInTheDocument();
    });
  });

  describe("the dialog message", () => {
    test("re-rendering the component with a  new message should properly display it", () => {
      // Render the component
      const { rerender } = render(
        <Notification
          showMessage={true}
          message="Test"
        />
      );

      // Confirm the correct message is being displayed on the page
      expect(within(
        screen
          .getByRole("dialog", { name: /notification dialog/i }))
          .getByText(/test/i)
        ).toBeInTheDocument();

      // Re-render the component with a new message prop
      rerender(
        <Notification
          showMessage={true}
          message="Another message"
        />
      );

      // Confirm the correct message is being displayed on the page
      expect(within(
        screen
          .getByRole("dialog", { name: /notification dialog/i }))
          .getByText(/another message/i)
        ).toBeInTheDocument();
    });

    test("the component should be displayed with an empty message since it is optional", () => {
      // Render the component
      render(<Notification showMessage={true} />);

      // Confirm the element is being displayed on the page
      const dialog = screen.getByRole("dialog", { name: /notification dialog/i });
      expect(dialog).toBeInTheDocument();
    });
  });
});
