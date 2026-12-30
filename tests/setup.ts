import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

afterEach(() => cleanup());

// Force MockProvider in tests — no real API calls or network.
process.env.NVIDIA_API_KEY = "";
process.env.CONTACT_WEBHOOK_URL = "";
process.env.GITHUB_USERNAME = "";
process.env.LOG_LEVEL = "silent";
