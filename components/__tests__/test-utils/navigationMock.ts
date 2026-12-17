import { vi } from "vitest";

// Mock the Next.js router
const navigationMock = vi.hoisted(() => {
  return {
    // Mock only the necessary Next.js router values
    useRouter: vi.fn(() => ({ replace: vi.fn() })),
    usePathname: vi.fn(),
    useSearchParams: vi.fn(() => new URLSearchParams()),
  };
});

export default navigationMock;
