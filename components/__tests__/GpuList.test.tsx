import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Component
import GpuList from "../GpuList";

// Sample data
import { gpuList } from "./data/data";

// Mocks
const navigate = vi.fn();

// Global variables
let user: ReturnType<typeof userEvent.setup>;

// Tests
describe("the the GpuList component", () => {
  describe("basic component rendering", () => {
    test("a list of GPUs is correctly rendered", () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={1}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Confirm the GPU list is present within the page
      for (const gpu of gpus) {
        expect(
          screen.getByRole("link", {
            // Conditional prevents unnecessary whitespaces on cards who lacks a line field
            name: `${gpu.manufacturer}${gpu.gpuline ? " " + gpu.gpuline : ""} ${gpu.model}`,
          }),
        ).toBeInTheDocument();
      }
    });

    test("the component should render any amount of entries", () => {
      // Get a single GPU to test
      const gpus = gpuList.slice(0, 1);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={1}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      const entriesAmount = screen.getAllByRole("link").length;
      expect(entriesAmount).toBe(1);
    });

    test("when there are no cards available, it should render nothing", () => {
      // Render the component
      render(
        <GpuList
          paginatedGpus={[]}
          currentPage={1}
          totalPages={1}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Assert the amount of list entries is equal to 0
      const entriesAmount = screen.queryAllByRole("link").length;
      expect(entriesAmount).toBe(0);
    });

    test("it should display a loading spinner while the list is loading", () => {
      // Render the component
      render(
        <GpuList
          paginatedGpus={[]}
          currentPage={1}
          totalPages={1}
          isPending={true}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Assert the loading spinner is being rendered on the page
      expect(screen.getByTestId("rotating-lines-loading")).toBeInTheDocument();
    });
  });

  describe("the arrow keys navigation", () => {
    beforeEach(() => {
      // Setup the user event
      user = userEvent.setup();

      // Clear the amount of calls made to the mocked function
      navigate.mockClear();
    });

    test("an arrow key should call the navigate function during a key press", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={2}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowRight]");

      // Assert the navigate function has been called
      expect(navigate).toHaveBeenCalledOnce();
    });

    test("the next page navigation should be allowed when there is a next one available", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={2}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowRight]");

      // Assert the navigate function has been called with the correct page number
      expect(navigate).toHaveBeenCalledWith(2);
    });

    test("the previous page navigation should be allowed when there is a previous one available", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={2}
          totalPages={2}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowLeft]");

      // Assert the navigate function has been called with the correct page number
      expect(navigate).toHaveBeenCalledWith(1);
    });

    test("when there is no next page, it should not call the navigate function", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={1}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowRight]");

      // Assert the navigate function has not been called
      expect(navigate).not.toHaveBeenCalled();
    });

    test("while on the first page, it should not call the navigate function when trying for the previous page", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={1}
          isPending={false}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowRight]");

      // Assert the navigate function has not been called
      expect(navigate).not.toHaveBeenCalled();
    });

    test("it should not call the navigate function while isPending is still true", async () => {
      // Get the first page of GPUs
      const gpus = gpuList.slice(0, 8);

      // Render the component
      render(
        <GpuList
          paginatedGpus={gpus}
          currentPage={1}
          totalPages={2}
          isPending={true}
          navigate={navigate}
          searchQuery=""
        />,
      );

      // Simulate an arrow key press
      await user.keyboard("[ArrowRight]");

      // Assert the navigate function has not been called
      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
