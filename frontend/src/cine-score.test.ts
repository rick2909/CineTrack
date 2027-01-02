// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import "./cine-score";
import type { CineTrackCineScore } from "./cine-score";

afterEach(() => document.body.replaceChildren());

async function mount(value: number | null = null) {
  const score = document.createElement("cinetrack-cine-score") as CineTrackCineScore;
  score.value = value;
  document.body.append(score);
  await score.updateComplete;
  return score;
}

describe("CineScore", () => {
  it("shows unrated and existing scores with accessible descriptions", async () => {
    const score = await mount();
    const slider = score.shadowRoot!.querySelector<HTMLElement>('[role="slider"]')!;
    expect(slider.getAttribute("aria-valuetext")).toBe("Not rated");
    score.value = 8;
    await score.updateComplete;
    expect(score.shadowRoot!.textContent).toContain("8.0");
    expect(slider.getAttribute("aria-valuetext")).toBe("8.0 / 10 · Excellent");
  });

  it("supports half points, boundaries and clearing with the keyboard", async () => {
    const score = await mount();
    score.allowClear = true;
    const changed = vi.fn();
    score.addEventListener("rating-change", changed);
    await score.updateComplete;
    const slider = score.shadowRoot!.querySelector<HTMLElement>('[role="slider"]')!;
    slider.dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
    slider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    await score.updateComplete;
    expect(score.value).toBe(9.5);
    expect(score.shadowRoot!.querySelectorAll<HTMLElement>(".fill")[9].style.width).toBe("50%");
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ detail: { value: 9.5 } }));
    score.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    expect(score.value).toBeNull();
    slider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(score.value).toBe(1);
    score.disabled = true;
    slider.dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
    expect(score.value).toBe(1);
  });

  it.each([
    [1, "Terrible"], [2.5, "Very Poor"], [3, "Poor"], [4.5, "Below Average"],
    [5, "Average"], [6.5, "Good"], [7, "Great"], [8.5, "Excellent"], [9, "Masterpiece"],
  ])("describes a score of %s as %s", async (value, description) => {
    const score = await mount(value);
    expect(score.shadowRoot!.querySelector('[role="slider"]')!.getAttribute("aria-valuetext"))
      .toContain(description);
  });

  it("tracks captured mouse and touch pointers while dragging", async () => {
    const score = await mount();
    const slider = score.shadowRoot!.querySelector<HTMLElement>('[role="slider"]')!;
    slider.getBoundingClientRect = () => ({ left: 10, width: 200 } as DOMRect);
    slider.setPointerCapture = vi.fn();
    const pointer = (type: string, x: number, pointerType: string) => {
      const event = new MouseEvent(type, { clientX: x, button: 0 });
      Object.defineProperties(event, {
        pointerId: { value: 7 }, isPrimary: { value: true }, pointerType: { value: pointerType },
      });
      slider.dispatchEvent(event);
    };
    for (const kind of ["mouse", "touch"]) {
      pointer("pointerdown", 30, kind);
      expect(score.value).toBe(1);
      pointer("pointermove", 175, kind);
      expect(score.value).toBe(8.5);
      pointer("pointerup", 175, kind);
      pointer("pointermove", 210, kind);
      expect(score.value).toBe(8.5);
    }
  });
});
