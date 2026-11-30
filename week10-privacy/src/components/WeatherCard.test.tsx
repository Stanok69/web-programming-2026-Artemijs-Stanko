import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WEATHER_CONSENT_KEY } from "./WeatherCard.tsx";
import WeatherCard from "./WeatherCard.tsx";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("WeatherCard", () => {
  it("does not call Open-Meteo without consent", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<WeatherCard index="04" />);
    expect(screen.getByRole("button", { name: "Show weather" })).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("calls Open-Meteo after Show weather and saves the consent", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    const user = userEvent.setup();
    render(<WeatherCard index="04" />);
    await user.click(screen.getByRole("button", { name: "Show weather" }));
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
    expect(localStorage.getItem(WEATHER_CONSENT_KEY)).toBe("true");
  });
});
