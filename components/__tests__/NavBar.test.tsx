import { describe, test, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Component
import NavBar from "../NavBar";

// Global variables
let user: ReturnType<typeof userEvent.setup>;

describe("the NavBar component", () => {
  describe("basic navigation bar rendering", () => {
    test("all available menu options should be present", () => {
      // Render the component
      render(<NavBar />);

      // Assert all of the navigation links are being rendered
      expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /gpus/i })).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /compare/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /add new/i }),
      ).toBeInTheDocument();
    });
  });

  describe("testing the mobile menu", () => {
    beforeEach(() => {
      // Setup the user event
      user = userEvent.setup();
    });

    test("only the desktop menu items should be rendered by default", async () => {
      // Render the component
      render(<NavBar />);

      // Confirm only the desktop menu items are being rendered
      expect(screen.getAllByRole("link", { name: /home/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /gpus/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /compare/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /add new/i })).toHaveLength(1);
    });

    test("the mobile menu can be toggled", async () => {
      // Render the component
      render(<NavBar />);

      // Assert the mobile menu can be toggled
      const toggleButton = screen.getByRole("button", {
        name: /toggle mobile menu/i,
      });
      await user.click(toggleButton);

      // Confirm the mobile menu items are being rendered alongside the desktop ones
      expect(screen.getAllByRole("link", { name: /home/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /gpus/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /compare/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /add new/i })).toHaveLength(2);
    });

    test("when closing the mobile menu, the items should not be rendered", async () => {
      // Render the component
      render(<NavBar />);

      // Open the mobile menu
      const toggleButton = screen.getByRole("button", {
        name: /toggle mobile menu/i,
      });
      await user.click(toggleButton);

      // Confirm the mobile menu items are being rendered alongside the desktop ones
      expect(screen.getAllByRole("link", { name: /home/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /gpus/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /compare/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /add new/i })).toHaveLength(2);

      // Close the menu
      await user.click(toggleButton);

      // Assert the mobile menu entries are not being rendered anymore
      expect(screen.getAllByRole("link", { name: /home/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /gpus/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /compare/i })).toHaveLength(1);
      expect(screen.getAllByRole("link", { name: /add new/i })).toHaveLength(1);
    });

    test("when opened, the mobile menu should not allow page scrolling", async () => {
      // Render the component
      render(<NavBar />);

      // Open the mobile menu
      const toggleButton = screen.getByRole("button", {
        name: /toggle mobile menu/i,
      });
      await user.click(toggleButton);

      // Confirm the mobile menu items are being rendered alongside the desktop ones
      expect(screen.getAllByRole("link", { name: /home/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /gpus/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /compare/i })).toHaveLength(2);
      expect(screen.getAllByRole("link", { name: /add new/i })).toHaveLength(2);

      // Confirm the scrolling have been disabled with the document body element
      expect(document.body).toHaveStyle({ overflow: "hidden" });
    });
  });
});
