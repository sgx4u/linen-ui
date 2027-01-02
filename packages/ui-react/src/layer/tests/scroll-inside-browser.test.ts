import { afterEach, expect, test } from "vitest";
import { scrollInside } from "../scroll-inside.js";

afterEach(() => {
    document.body.replaceChildren();
    window.scrollTo(0, 0);
});

/** Puts a list of ten items of 50 by 50 far down the page. */
function drawList(): HTMLElement {
    const list = document.createElement("div");
    list.style.cssText = "margin-top: 3000px; width: 100px; height: 100px; overflow: auto;";
    for (let index = 0; index < 10; index += 1) {
        const item = document.createElement("div");
        item.style.cssText = `width: 50px; height: 50px; margin-left: ${index * 50}px;`;
        list.append(item);
    }
    document.body.append(list);

    return list;
}

test("the list moves as little as it takes, and the page stays", () => {
    const list = drawList();
    const at = (index: number) => {
        scrollInside(list, list.children[index] as Element);

        return [list.scrollLeft, list.scrollTop];
    };
    // A scroll bar takes some of the 100 pixels.
    const seen = [list.clientWidth, list.clientHeight];
    expect(at(0)).toEqual([0, 0]);

    const [left = 0, top = 0] = at(5);
    expect(left).toBeGreaterThanOrEqual(300 - 100);
    expect(top).toBeGreaterThanOrEqual(300 - 100);
    expect(left).toBeLessThanOrEqual(300 - (seen[0] ?? 0));
    expect(top).toBeLessThanOrEqual(300 - (seen[1] ?? 0));
    expect(at(5)).toEqual([left, top]);
    expect(at(2)).toEqual([100, 100]);
    expect(window.scrollY).toBe(0);
});

test("a list that is drawn smaller moves as far as one of its real size", () => {
    const list = drawList();
    const last = list.lastElementChild as Element;
    scrollInside(list, last);
    const whole = list.scrollTop;

    list.scrollTo(0, 0);
    list.style.scale = "0.5";
    scrollInside(list, last);
    expect(Math.abs(list.scrollTop - whole)).toBeLessThanOrEqual(1);
});

test("a list that is not drawn stays as it is", () => {
    const list = drawList();
    list.style.display = "none";
    scrollInside(list, list.lastElementChild as Element);
    list.style.display = "";
    expect(list.scrollTop).toBe(0);
});

test("an item goes to the middle, or as near to it as the ends let it", () => {
    const list = drawList();
    const topOf = (index: number): number => {
        scrollInside(list, list.children[index] as Element, true);

        return list.scrollTop;
    };

    // The middle of the item is at 275, and that of the list at 50.
    expect(topOf(5)).toBe(225);
    expect(topOf(4)).toBe(175);
    expect(topOf(0)).toBe(0);
    expect(topOf(9)).toBe(list.scrollHeight - list.clientHeight);
});

test("the margin above and below an item stays free", () => {
    const list = drawList();
    const item = list.children[4] as HTMLElement;
    item.style.scrollMarginTop = "20px";
    item.style.scrollMarginBottom = "10px";
    list.scrollTo(0, 400);
    scrollInside(list, item);
    expect(list.scrollTop).toBe(180);

    list.scrollTo(0, 0);
    scrollInside(list, item);
    expect(list.scrollTop).toBe(160);
});

test("the scroll margin beside an item is kept free", () => {
    const list = drawList();
    const item = list.children[5] as HTMLElement;
    scrollInside(list, item);
    const { scrollLeft } = list;

    item.style.scrollMargin = "0 20px";
    scrollInside(list, item);
    expect(list.scrollLeft).toBe(scrollLeft + 20);
    list.scrollLeft = 400;
    scrollInside(list, item);
    expect(list.scrollLeft).toBe(230);
});
