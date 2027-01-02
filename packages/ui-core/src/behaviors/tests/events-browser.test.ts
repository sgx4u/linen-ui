import { expect, test } from "vitest";
import { isRtl } from "../direction.js";
import { isPreventedByPage, matchesKey, preventAsBehavior } from "../events.js";

/** Whether a press that types `key` at the place `code` is for `wanted`. */
const matches = (key: string, code: string, wanted: string): boolean =>
    matchesKey(new KeyboardEvent("keydown", { key, code }), wanted);

test("a key is known by what it types", () => {
    expect(matches("K", "KeyK", "k")).toBe(true);
    expect(matches("Escape", "Escape", "escape")).toBe(true);
    expect(matches("Escape", "", "k")).toBe(false);
});

test("a letter or a digit that another script types is known by its place", () => {
    expect(matches("л", "KeyK", "k")).toBe(true);
    expect(matches("ª", "Digit1", "1")).toBe(true);
    expect(matches("!", "Digit1", "1")).toBe(true);
    // The layout has another letter there, or a mark in place of the letter.
    expect(matches("t", "KeyK", "k")).toBe(false);
    expect(matches(",", "KeyW", "w")).toBe(false);
});

test("the keydown of a browser that fills a field in is for no key", () => {
    // It is a plain event, with no `key` and no `code`.
    expect(matchesKey(new Event("keydown") as KeyboardEvent, "k")).toBe(false);
});

test("an event that a Behavior prevented is not prevented by the page", () => {
    /** An event that can be prevented. */
    const event = (): Event => new Event("keydown", { cancelable: true });
    const [untouched, ours, theirs] = [event(), event(), event()];
    preventAsBehavior(ours);
    theirs.preventDefault();
    preventAsBehavior(theirs);

    expect([untouched, ours, theirs].map(isPreventedByPage)).toEqual([
        false,
        false,
        true,
    ]);
    expect(ours.defaultPrevented).toBe(true);
});

test("the direction is the one the element is drawn in", () => {
    document.body.innerHTML = `<div dir="rtl"><p></p></div><p></p>`;
    const [inside, outside] = document.querySelectorAll("p");

    expect([isRtl(inside!), isRtl(outside!)]).toEqual([true, false]);
    document.body.replaceChildren();
});
