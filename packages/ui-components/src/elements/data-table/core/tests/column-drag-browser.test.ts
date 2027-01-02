import { afterEach, expect, test, vi } from "vitest";
import { dragColumn } from "../column-drag.js";

afterEach(async () => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
    // A drag that ended holds back the click of the same moment.
    await new Promise((resolve) => setTimeout(resolve));
});

/** A table of four columns, 100 wide each, of which the first stays. */
function table(dir = "ltr") {
    const cells = (name: string) =>
        ["a", "b", "c", "d"]
            .map((id) => `<${name} style="padding:0">${id}</${name}>`)
            .join("");
    document.body.innerHTML = `<div dir="${dir}" style="width:400px;overflow:auto"><table style="width:400px;table-layout:fixed;border-collapse:collapse"><tr>${cells("th")}</tr><tr>${cells("td")}</tr><tr><td colspan="4">wide</td></tr></table></div>`;
    const heads = [...document.querySelectorAll("th")];
    const body = [...document.querySelectorAll("tr:nth-child(2) td")];
    const onMove = vi.fn();
    const onClick = vi.fn();
    const capture = vi.fn();
    for (const head of heads) {
        head.setPointerCapture = capture;
        head.addEventListener("click", onClick);
        head.addEventListener("pointerdown", (event) => {
            dragColumn({ head, event, first: 1, last: 3, onMove });
        });
    }
    /** Sends a pointer event to a header cell. */
    const point = (type: string, x: number, init: PointerEventInit = {}) =>
        heads[1]?.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                isPrimary: true,
                pointerId: 1,
                buttons: 1,
                clientX: x,
                ...init,
            }),
        );
    /** Gives how far each cell of a row is moved. */
    const shifts = (row: readonly Element[]) =>
        row.map((cell) => (cell as HTMLElement).style.transform);

    return { heads, body, onMove, onClick, capture, point, shifts };
}

test("the cells follow the pointer, the columns they pass make room, and the drop tells the place", () => {
    const { heads, body, onMove, capture, point, shifts } = table();
    point("pointerdown", 0);
    point("pointermove", 4);
    expect(capture).not.toHaveBeenCalled();

    point("pointermove", 40);
    expect(capture).toHaveBeenCalledOnce();
    expect(shifts(body)).toEqual(["", "translateX(40px)", "", ""]);
    expect((heads[1] as HTMLElement).dataset["state"]).toBe("dragging");

    point("pointermove", 60);
    expect(shifts(heads)).toEqual([
        "",
        "translateX(60px)",
        "translateX(-100px)",
        "translateX(0px)",
    ]);
    // It goes no further than the last column.
    point("pointermove", 900);
    expect(shifts(body)).toEqual([
        "",
        "translateX(200px)",
        "translateX(-100px)",
        "translateX(-100px)",
    ]);

    point("pointerup", 900);
    expect(onMove).toHaveBeenCalledExactlyOnceWith(3);
    expect(shifts(body)).toEqual(["", "", "", ""]);
    expect((heads[1] as HTMLElement).dataset["state"]).toBeUndefined();
    point("pointermove", 0);
    expect(shifts(body)).toEqual(["", "", "", ""]);
});

test("a sheet lifts the column, a slot shows where it lands, and both go when it is dropped", async () => {
    const { point } = table();
    /** The sheet or the slot. */
    const part = (name: string) =>
        document.querySelector<HTMLElement>(`[data-slot=data-table-${name}]`);
    point("pointerdown", 0);
    expect(part("lift")).toBeNull();
    point("pointermove", 60);
    expect(part("lift")?.style).toMatchObject({
        left: "100px",
        width: "100px",
        transform: "translateX(60px)",
    });
    expect(part("slot")?.style.transform).toBe("translateX(100px)");

    point("pointerup", 60);
    expect(part("slot")).toBeNull();
    await vi.waitFor(() => {
        expect(part("lift")).toBeNull();
    });
});

test("it does not pass a column it may not, and a drop on its own place tells nothing", () => {
    const { body, onMove, point, shifts } = table();
    point("pointerdown", 0);
    point("pointermove", -300);
    expect(shifts(body)).toEqual(["", "translateX(0px)", "", ""]);
    point("pointerup", -300);
    expect(onMove).not.toHaveBeenCalled();
});

test("a column goes back over those before it, and from the right in a table that reads so", () => {
    const { heads, onMove, shifts } = table("rtl");
    const send = (type: string, x: number) =>
        heads[3]?.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                isPrimary: true,
                buttons: 1,
                clientX: x,
            }),
        );
    send("pointerdown", 0);
    send("pointermove", 160);
    expect(shifts(heads)).toEqual([
        "",
        "translateX(-100px)",
        "translateX(-100px)",
        "translateX(160px)",
    ]);
    send("pointerup", 160);
    expect(onMove).toHaveBeenCalledExactlyOnceWith(1);
});

test("the click that ends a drag reaches nothing, and the next one does", async () => {
    const { heads, onClick, point } = table();
    point("pointerdown", 0);
    point("pointermove", 90);
    point("pointerup", 90);
    heads[1]?.click();
    expect(onClick).not.toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 10));
    heads[1]?.click();
    expect(onClick).toHaveBeenCalledOnce();

    // A press that does not move is a click.
    point("pointerdown", 0);
    point("pointerup", 0);
    heads[1]?.click();
    expect(onClick).toHaveBeenCalledTimes(2);
});

test.each<[string, (point: ReturnType<typeof table>["point"]) => void]>([
    [
        "Escape",
        () => dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })),
    ],
    ["a cancelled pointer", (point) => point("pointercancel", 90)],
    [
        "a button let go out of the page",
        (point) => point("pointermove", 90, { buttons: 0 }),
    ],
])("%s puts the column back", (_, stop) => {
    const { body, onMove, point, shifts } = table();
    point("pointerdown", 0);
    point("pointermove", 90);
    dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    point("pointermove", 95, { pointerId: 2 });
    expect(shifts(body)[1]).toBe("translateX(90px)");
    stop(point);
    expect(shifts(body)).toEqual(["", "", "", ""]);
    point("pointerup", 90);
    expect(onMove).not.toHaveBeenCalled();

    // Before it moved there is nothing to put back.
    point("pointerdown", 0);
    stop(point);
    point("pointermove", 90);
    expect(shifts(body)).toEqual(["", "", "", ""]);
});

test("another finger that lifts, clicks or is cancelled leaves the held column alone", () => {
    const { heads, body, onMove, onClick, point, shifts } = table();
    point("pointerdown", 0);
    point("pointerup", 0, { pointerId: 2 });
    point("pointermove", 90);
    for (const type of ["pointerup", "pointercancel"]) {
        point(type, 0, { pointerId: 2 });
        expect(shifts(body)[1]).toBe("translateX(90px)");
        expect(onMove).not.toHaveBeenCalled();
    }
    heads[2]?.click();
    expect(onClick).toHaveBeenCalledOnce();

    // The click that ends the drag still reaches nothing.
    point("pointerup", 90);
    expect(onMove).toHaveBeenCalledExactlyOnceWith(2);
    heads[1]?.click();
    expect(onClick).toHaveBeenCalledOnce();
});

test("only the main button drags, and nothing slides when less motion is asked for", () => {
    const { heads, body, point, shifts } = table();
    point("pointerdown", 0, { button: 2 });
    point("pointermove", 90);
    expect(shifts(body)).toEqual(["", "", "", ""]);

    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    point("pointerdown", 0);
    point("pointermove", 90);
    expect((heads[2] as HTMLElement).style.transition).toContain("none");
    point("pointerup", 90);
    expect(heads[1]?.getAnimations()).toEqual([]);
    expect(document.querySelector("[data-slot=data-table-lift]")).toBeNull();
});

/** A table of ten columns, 100 wide each, in a box of 400 that scrolls. */
function wideTable(dir = "ltr", pinned: readonly number[] = []) {
    const cells = Array.from({ length: 10 }, (_, at) => {
        const side = at === 0 ? "inset-inline-start:0" : "inset-inline-end:0";

        return `<th style="padding:0;${pinned.includes(at) ? `position:sticky;${side}` : ""}">${String(at)}</th>`;
    }).join("");
    document.body.innerHTML = `<div dir="${dir}" style="position:absolute;left:0;top:0;width:400px;overflow:auto"><table style="width:1000px;table-layout:fixed;border-collapse:collapse"><tr>${cells}</tr></table></div>`;
    const box = document.querySelector("div") as HTMLElement;
    const heads = [...document.querySelectorAll("th")];
    const onMove = vi.fn();
    /** Sends a pointer event to a header cell. */
    const point = (at: number, type: string, x: number) =>
        heads[at]?.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                isPrimary: true,
                buttons: 1,
                clientX: x,
            }),
        );
    for (const head of heads) {
        head.setPointerCapture = vi.fn();
        head.addEventListener("pointerdown", (event) => {
            dragColumn({
                head,
                event,
                first: pinned.includes(0) ? 1 : 0,
                last: pinned.includes(9) ? 8 : 9,
                onMove,
            });
        });
    }

    return { box, heads, onMove, point };
}

test("held at an edge the table scrolls to its end, and one drag goes all the way and back", async () => {
    const { box, heads, onMove, point } = wideTable();
    point(0, "pointerdown", 50);
    point(0, "pointermove", 395);
    await vi.waitFor(
        () => {
            expect(box.scrollLeft).toBe(600);
        },
        { timeout: 3000 },
    );
    // It is still under the pointer: 345 of the pointer and 600 of the scroll.
    expect(heads[0]?.style.transform).toBe("translateX(900px)");

    point(0, "pointermove", 5);
    await vi.waitFor(
        () => {
            expect(box.scrollLeft).toBe(0);
        },
        { timeout: 3000 },
    );
    point(0, "pointermove", 200);
    point(0, "pointerup", 200);
    expect(onMove).toHaveBeenCalledExactlyOnceWith(1);

    // Nothing scrolls once it is dropped.
    const left = box.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(box.scrollLeft).toBe(left);
});

test("the wheel scrolls under a held column, and a drag away from an edge does not scroll to it", async () => {
    const { box, heads, point } = wideTable();
    // Before the column moves, a scroll moves nothing.
    point(3, "pointerdown", 390);
    box.dispatchEvent(new Event("scroll"));
    expect(heads[3]?.style.transform).toBe("");
    point(3, "pointermove", 380);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(box.scrollLeft).toBe(0);

    box.scrollLeft = 100;
    await vi.waitFor(() => {
        expect(heads[3]?.style.transform).toBe("translateX(90px)");
    });
    point(3, "pointercancel", 380);
});

test.each<[string, number, number, number]>([
    // Next to the pinned column, which is 100 wide, and away from the box's edge.
    ["ltr", 1, 150, 290],
    ["rtl", 1, 250, 110],
])("in %s a pinned column is the edge", async (dir, at, from, to) => {
    const { box, point } = wideTable(dir, [0, 9]);
    point(at, "pointerdown", from);
    point(at, "pointermove", to);
    await vi.waitFor(() => {
        expect(Math.abs(box.scrollLeft)).toBeGreaterThan(20);
    });
    point(at, "pointercancel", to);
});

test("a drag that ends outside the page leaves the next click alone", async () => {
    const { heads, onClick, point } = table();
    point("pointerdown", 0);
    point("pointermove", 90);
    point("pointermove", 95, { buttons: 0 });

    point("pointerup", 0);
    heads[1]?.click();
    expect(onClick).toHaveBeenCalledOnce();
});

test("Escape reaches nothing else while a column is dragged, so a Dialog around stays open", () => {
    const { heads, point } = table();
    const heard = vi.fn();
    document.body.addEventListener("keydown", heard, { once: true });
    /** Presses Escape, and says whether the browser may act on it. */
    const escape = () =>
        heads[1]?.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            }),
        );
    point("pointerdown", 0);
    point("pointermove", 90);
    expect(escape()).toBe(false);
    expect(heard).not.toHaveBeenCalled();

    // A press that has not moved yet is no drag.
    point("pointerdown", 0);
    expect(escape()).toBe(true);
    expect(heard).toHaveBeenCalledOnce();
});
