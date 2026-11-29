import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BusinessProvider } from "@/components/bolobiz/business-provider";
import { Voice } from "@/components/bolobiz/voice";
import { useBusiness } from "@/components/bolobiz/business-context";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/components/bolobiz/shell", () => ({ Shell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));

class MockRecognition {
  static current: MockRecognition | null = null;
  lang = "";
  continuous = false;
  interimResults = false;
  maxAlternatives = 0;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onresult: ((event: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void) | null = null;
  start = vi.fn(() => this.onstart?.());
  stop = vi.fn(() => this.onend?.());
  abort = vi.fn(() => this.onend?.());
  constructor() { MockRecognition.current = this; }
}
function Sales() {
  const { sales } = useBusiness();
  return <output aria-label="Sales">{sales}</output>;
}
function start() {
  render(<BusinessProvider><Voice /><Sales /></BusinessProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
  const r = MockRecognition.current;
  if (!r) throw new Error("Recognition did not start");
  return r;
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("SpeechRecognition", MockRecognition);
  vi.stubGlobal("isSecureContext", true);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); MockRecognition.current = null; });

describe("microphone recovery", () => {
  it("retries an early empty end and records recognized speech only after confirmation", () => {
    const r = start();
    act(() => { r.onend?.(); vi.advanceTimersByTime(250); });
    expect(r.start).toHaveBeenCalledTimes(2);
    act(() => r.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "Aaj 5 biryani orders mile, total 750 rupees." } }] }));
    expect(screen.getByLabelText("Sales")).toHaveTextContent("2450");
    fireEvent.click(screen.getByRole("button", { name: "Confirm & save" }));
    expect(screen.getByLabelText("Sales")).toHaveTextContent("3200");
  });
  it("keeps interim speech when the user stops before a final result", () => {
    const r = start();
    act(() => r.onresult?.({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: "5 biryani total 750 rupees" } }] }));
    fireEvent.click(screen.getByRole("button", { name: "Stop listening" }));
    expect(screen.getByRole("button", { name: "Confirm & save" })).toBeEnabled();
    expect(r.start).toHaveBeenCalledTimes(1);
  });
  it("does not retry denied permission", () => {
    const r = start();
    act(() => { r.onerror?.({ error: "not-allowed" }); r.onend?.(); vi.advanceTimersByTime(500); });
    expect(r.start).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Start listening" })).toBeEnabled();
  });
  it("bounds silence retries to the original deadline", () => {
    const r = start();
    act(() => { r.onerror?.({ error: "no-speech" }); r.onend?.(); vi.advanceTimersByTime(250); });
    act(() => vi.advanceTimersByTime(11750));
    expect(r.abort).toHaveBeenCalledTimes(1);
    expect(r.start).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Start listening" })).toBeEnabled();
  });
});