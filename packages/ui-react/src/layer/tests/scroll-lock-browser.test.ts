import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { lockScroll } from "../scroll-lock.js";

const root = document.documentElement;

/** Every hold of a test, so one that fails does not leave the page locked. */
const holds: (() => void)[] = [];

/** Locks `page` until the end of the test, or until it is let go of. */
function lock(page: Document, inside?: Element): () => void {
    const release = lockScroll(page, inside);
    holds.push(release);

    return release;
}

afterEach(() => {
    for (const release of holds.splice(0)) release();
    root.removeAttribute("style");
    document.body.replaceChildren();
});

test("the lock is held until the last holder lets go, and puts the styles back", () => {
    root.style.overflow = "scroll";
    root.style.scrollbarGutter = "stable both-edges";

    const first = lock(document);
    const second = lock(document);
    expect(root.style.overflow).toBe("hidden");

    first();
    // Letting go twice counts once.
    first();
    expect(root.style.overflow).toBe("hidden");

    second();
    expect(root.style.overflow).toBe("scroll");
    expect(root.style.scrollbarGutter).toBe("stable both-edges");

    const again = lock(document);
    expect(root.style.overflow).toBe("hidden");
    again();
    expect(root.style.overflow).toBe("scroll");
});

test("a page that scrolls keeps the room of its scrollbar while locked", () => {
    const tall = document.createElement("div");
    tall.style.height = "5000px";
    document.body.append(tall);
    const takesRoom = innerWidth > root.clientWidth;

    const release = lock(document);
    // One that is drawn over the page, as on a phone, takes no room.
    expect(root.style.scrollbarGutter).toBe(takesRoom ? "stable" : "");
    expect(root.style.overflow).toBe("hidden");

    release();
    expect(root.style.scrollbarGutter).toBe("");
    expect(root.style.overflow).toBe("");
});

test("a page that does not scroll is given no room for a scrollbar", () => {
    const release = lock(document);
    expect(root.style.scrollbarGutter).toBe("");

    release();
    expect(root.style.overflow).toBe("");
});

test("the lock puts back an overflow that was set for one direction", () => {
    root.style.overflowY = "scroll";

    lock(document)();
    expect(root.style.cssText).toBe("overflow-y: scroll;");
});

test.each(["overflow-x: hidden", "overflow-y: auto"])(
    "a page whose body has %s stays where it is scrolled",
    (declaration) => {
        const style = document.createElement("style");
        style.textContent = `html, body { height: 100% } body { ${declaration} }`;
        const tall = document.createElement("div");
        tall.style.height = "5000px";
        document.body.append(style, tall);
        scrollTo(0, 700);
        const { width } = tall.getBoundingClientRect();

        const release = lock(document);
        const { top, width: locked } = tall.getBoundingClientRect();
        expect([scrollY, locked]).toEqual([700, width]);
        expect(getComputedStyle(document.body).overflow).toBe("hidden");

        release();
        expect(scrollY).toBe(700);
        expect(tall.getBoundingClientRect().top).toBe(top);
        expect(document.body.style.cssText + root.style.cssText).toBe("");
    },
);

test("a body that scrolls by itself is held, by script and by key, and keeps its place", async () => {
    const style = document.createElement("style");
    style.textContent = `html, body { height: 100%; overflow-x: hidden }`;
    const tall = document.createElement("div");
    tall.style.height = "5000px";
    tall.tabIndex = 0;
    document.body.append(style, tall);
    document.body.scrollTop = 700;
    const before = tall.getBoundingClientRect();
    tall.focus({ preventScroll: true });

    const release = lock(document);
    await userEvent.keyboard("{PageDown}");
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(tall.getBoundingClientRect()).toEqual(before);

    release();
    expect(document.body.scrollTop).toBe(700);
    expect(document.body.style.cssText + root.style.cssText).toBe("");
    await userEvent.keyboard("{PageDown}");
    await expect.poll(() => document.body.scrollTop).toBeGreaterThan(700);
});

test("the lock of one page leaves another page alone", () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const other = frame.contentDocument as Document;

    const release = lock(other);
    expect(other.documentElement.style.overflow).toBe("hidden");
    expect(root.style.overflow).toBe("");

    lock(document)();
    expect(other.documentElement.style.overflow).toBe("hidden");
    release();
    expect(other.documentElement.style.overflow).toBe("");
});

test.each([
    ["short", "html { overflow-y: scroll }", "100px"],
    ["short", "body { overflow-y: scroll }", "100px"],
    ["short", "html { scrollbar-gutter: stable }", "100px"],
    ["tall", "html { scrollbar-gutter: stable both-edges }", "5000px"],
    ["tall", "html { overflow: hidden }", "5000px"],
    [
        "tall",
        "html { overflow-y: scroll } body { overflow-x: hidden }",
        "5000px",
    ],
    ["tall", "", "5000px"],
])("a %s page with `%s` does not shift sideways", (_kind, css, height) => {
    const style = document.createElement("style");
    style.textContent = css;
    const content = document.createElement("div");
    content.style.height = height;
    document.body.append(style, content);
    /** Where the content starts and how wide it is. */
    const place = (): number[] => {
        const { left, width } = content.getBoundingClientRect();

        return [left, width];
    };
    const before = place();

    const release = lock(document);
    expect(place()).toEqual(before);

    release();
    expect(place()).toEqual(before);
});

test("the boxes around an element that scroll are locked too, until the last holder lets go", () => {
    document.body.innerHTML = `<div style="overflow: auto; width: 200px; height: 100px">
        <div style="overflow: visible"><p style="height: 900px">Long</p></div>
    </div><div style="overflow: auto">Beside</div>`;
    const [box, beside] = document.body.children as unknown as [
        HTMLElement,
        HTMLElement,
    ];
    const plain = box.firstElementChild as HTMLElement;
    const text = plain.firstElementChild!;
    box.scrollTop = 40;
    const { width } = text.getBoundingClientRect();

    const first = lock(document, text);
    const second = lock(document, text);
    expect(box.style.overflow).toBe("hidden");
    expect(box.scrollTop).toBe(40);
    expect(text.getBoundingClientRect().width).toBe(width);
    expect(root.style.overflow).toBe("hidden");
    expect(plain.style.overflow).toBe("visible");
    expect(beside.style.overflow).toBe("auto");

    first();
    expect(box.style.overflow).toBe("hidden");
    second();
    expect(box.style.overflow).toBe("auto");
    expect(box.style.scrollbarGutter).toBe("");
    expect(root.style.overflow).toBe("");
});
