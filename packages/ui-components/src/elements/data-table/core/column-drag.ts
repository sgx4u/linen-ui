/** Dragging a column of a table to another place by its name. */

import { getSum } from "@sgx4u/number";
import { isRtl } from "linen-ui";
import {
    dataTableLiftClassName,
    dataTableSlotClassName,
} from "./data-table-definition.js";

/** How near to an edge the pointer scrolls the table, in pixels. */
const edgeSize = 60;
/** How far the table scrolls in a second at the very edge, in pixels. */
const edgeSpeed = 900;

/** What a drag of a column starts with. */
export type ColumnDragInputType = {
    /** The header cell that is pressed. */
    readonly head: HTMLTableCellElement;
    /** The press on it. */
    readonly event: PointerEvent;
    /** The place of the first column it can go to, counted in cells from 0. */
    readonly first: number;
    /** The place of the last column it can go to. */
    readonly last: number;
    /** Runs with the new place when the column is dropped on another one. */
    readonly onMove: (to: number) => void;
};

/**
 * Lets the pointer that pressed a header cell drag its column sideways.
 *
 * The cells of the column follow the pointer and have the `data-state`
 * `dragging`. A sheet with a shadow lifts them off the table, the columns they
 * pass make room, and a slot shows where they land. The table itself changes only
 * in `onMove`. Near an edge of a table that scrolls sideways, or of a pinned column
 * there, the table goes on scrolling while the column is held. Escape puts the column back. A press that does not move stays a
 * click, and the click that ends a drag reaches nothing.
 *
 * @example
 * head.addEventListener("pointerdown", (event) => {
 *     dragColumn({ head, event, first: 0, last: 3, onMove });
 * });
 */
export function dragColumn({
    head,
    event: press,
    first,
    last,
    onMove,
}: ColumnDragInputType): void {
    if (press.button !== 0 || !press.isPrimary) return;

    const controller = new AbortController();
    const { signal } = controller;
    const at = head.cellIndex;
    const table = head.closest("table") as HTMLTableElement;
    const box = table.parentElement as HTMLElement;
    const row = head.parentElement as HTMLTableRowElement;
    const widths = [...row.cells].map((cell) => cell.offsetWidth);
    const width = widths[at] as number;
    // Places count from the right in a table that reads from the right.
    const sign = isRtl(table) ? -1 : 1;
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scrolled = box.scrollLeft;
    let isDragging = false;
    /** Where the pointer is now. */
    let pointerX = press.clientX;
    let frame = 0;
    let to = at;
    /** How far the column went, and how far its new place is. */
    let travel = 0;
    let passed = 0;

    /** Makes a box as large as the column, at the place it starts from. */
    const boxOf = (slot: string, className: string): HTMLElement => {
        const made = document.createElement("div");
        made.dataset["slot"] = slot;
        made.ariaHidden = "true";
        made.className = className;
        Object.assign(made.style, {
            left: `${String(table.offsetLeft + head.offsetLeft)}px`,
            top: `${String(table.offsetTop)}px`,
            width: `${String(width)}px`,
            height: `${String(table.offsetHeight)}px`,
        });

        return made;
    };
    const lift = boxOf("data-table-lift", dataTableLiftClassName());
    const slot = boxOf("data-table-slot", dataTableSlotClassName());

    /** Gives the cells of a column, without the rows that are one wide cell. */
    const cellsOf = (index: number): HTMLElement[] =>
        [...table.rows]
            .filter((one) => one.cells.length === widths.length)
            .map((one) => one.cells[index] as HTMLElement);

    /** Moves the other columns out of the way. */
    const makeRoom = (): void => {
        for (let index = first; index <= last; index += 1) {
            if (index === at) continue;
            const shift =
                index > at && index <= to
                    ? -width
                    : index < at && index >= to
                      ? width
                      : 0;
            for (const cell of cellsOf(index)) {
                cell.style.transition = isStill
                    ? "none"
                    : "transform 200ms ease";
                cell.style.transform = `translateX(${String(shift * sign)}px)`;
            }
        }
    };

    /** Finds the place the column is over: past the middle of its neighbour. */
    const findPlace = (): void => {
        const step = travel < 0 ? -1 : 1;
        to = at;
        passed = 0;
        while (to !== (step === 1 ? last : first)) {
            const next = widths[to + step] as number;
            if (Math.abs(travel) <= Math.abs(passed) + next / 2) break;
            passed += next * step;
            to += step;
        }
    };

    /** Puts the column under the pointer, and the others where they make room. */
    const follow = (): void => {
        const moved = pointerX - press.clientX + box.scrollLeft - scrolled;
        travel = Math.min(
            getSum(widths.slice(at + 1, last + 1)),
            Math.max(-getSum(widths.slice(first, at)), moved * sign),
        );
        for (const cell of cellsOf(at)) {
            cell.dataset["state"] = "dragging";
            cell.style.transform = `translateX(${String(travel * sign)}px)`;
        }
        lift.style.transform = `translateX(${String(travel * sign)}px)`;
        const old = to;
        findPlace();
        slot.style.transform = `translateX(${String(passed * sign)}px)`;
        if (to !== old) makeRoom();
    };

    /** Gives the edges of what is in view between the pinned columns. */
    const edges = (): readonly [number, number] => {
        const { left, right } = box.getBoundingClientRect();
        const sides = [row.cells[first - 1], row.cells[last + 1]].map((cell) =>
            cell !== undefined && getComputedStyle(cell).position === "sticky"
                ? cell.getBoundingClientRect()
                : undefined,
        );
        const [before, after] = sign === 1 ? sides : sides.reverse();

        return [
            Math.max(0, before?.right ?? left),
            Math.min(innerWidth, after?.left ?? right),
        ];
    };

    let time = performance.now();
    /** Scrolls on in each frame while the column is held near an edge. */
    const scrollOn = (now: number): void => {
        // A frame that comes late does not jump.
        const seconds = Math.min(now - time, 50) / 1000;
        time = now;
        frame = requestAnimationFrame(scrollOn);
        const [left, right] = edges();
        // From an edge, a column can be dragged away without a scroll to it.
        const depth =
            pointerX > press.clientX
                ? Math.max(0, pointerX - (right - edgeSize))
                : Math.min(0, pointerX - (left + edgeSize));
        if (depth === 0) return;

        const share = Math.max(-1, Math.min(1, depth / edgeSize));
        box.scrollBy({
            left: share * edgeSpeed * seconds,
            behavior: "instant",
        });
        follow();
    };

    /** Lets go of the column. The table is as it was, until `onMove` changes it. */
    const end = (): void => {
        controller.abort();
        cancelAnimationFrame(frame);
        slot.remove();
        if (isStill) lift.remove();
        else {
            lift.animate(
                {
                    transform: `translateX(${String(passed * sign)}px)`,
                    opacity: 0,
                },
                { duration: 150, easing: "ease-out", fill: "forwards" },
            ).onfinish = () => {
                lift.remove();
            };
        }
        for (let index = first; index <= last; index += 1) {
            for (const cell of cellsOf(index)) {
                cell.style.removeProperty("transition");
                cell.style.removeProperty("transform");
                if (index !== at) continue;
                delete cell.dataset["state"];
                if (isStill) continue;
                // From where it was let go, it slides into its place.
                const rest = (travel - passed) * sign;
                cell.animate(
                    { transform: [`translateX(${String(rest)}px)`, "none"] },
                    { duration: 150, easing: "ease-out" },
                );
            }
        }
    };

    /** Puts the column back where it was. */
    const cancel = (): void => {
        passed = 0;
        if (isDragging) end();
        else controller.abort();
    };
    // Aborts when the pointer that drags is let go, or went away.
    const lost = new AbortController();
    /** Puts the column back when the pointer went away with no release. */
    const lose = (): void => {
        lost.abort();
        cancel();
    };

    addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerId !== press.pointerId) return;
            // The button was let go where the page could not hear it.
            if ((event.buttons & 1) === 0) {
                lose();

                return;
            }

            pointerX = event.clientX;
            // A click also moves the pointer a little.
            if (!isDragging && Math.abs(pointerX - press.clientX) < 5) return;

            if (!isDragging) {
                isDragging = true;
                head.setPointerCapture(press.pointerId);
                frame = requestAnimationFrame(scrollOn);
                // The slot is behind the cells, and the sheet above the others.
                box.prepend(slot);
                box.append(lift);
                // The click that ends the drag would sort the column.
                addEventListener(
                    "pointerup",
                    ({ pointerId }) => {
                        if (pointerId !== press.pointerId) return;

                        lost.abort();
                        const stop = new AbortController();
                        addEventListener(
                            "click",
                            (click) => {
                                click.stopPropagation();
                                click.preventDefault();
                            },
                            { capture: true, signal: stop.signal },
                        );
                        setTimeout(() => {
                            stop.abort();
                        });
                    },
                    { signal: lost.signal },
                );
            }
            follow();
        },
        { signal },
    );
    addEventListener(
        "pointerup",
        (event) => {
            if (event.pointerId !== press.pointerId) return;
            if (!isDragging) {
                controller.abort();

                return;
            }
            end();
            if (to !== at) onMove(to);
        },
        { signal },
    );
    addEventListener(
        "pointercancel",
        (event) => {
            if (event.pointerId === press.pointerId) lose();
        },
        { signal },
    );
    // The wheel scrolls it too.
    box.addEventListener(
        "scroll",
        () => {
            if (isDragging) follow();
        },
        { signal },
    );
    addEventListener(
        "keydown",
        (event) => {
            if (event.key !== "Escape") return;

            if (isDragging) {
                // Heard here only, so a Dialog around the table stays open.
                event.preventDefault();
                event.stopPropagation();
            }
            cancel();
        },
        { capture: true, signal },
    );
}
