/**
 * Draws Components with the CSS an app has, so a browser test can measure
 * them. Importing this file adds the host to the page of the test file, and
 * takes it away after the last test.
 */

import { afterEach, beforeAll } from "vitest";
import {
    tableClassName,
    tablePartClassName,
    type TablePartType,
} from "../../core.js";
import { createCompiler } from "../tailwind.js";

/** The element everything is drawn in, 320 pixels wide. */
export const host: HTMLElement = document.createElement("div");
const style = document.createElement("style");
let compiler: Awaited<ReturnType<typeof createCompiler>>;

beforeAll(async () => {
    compiler = await createCompiler();
    document.head.append(style);
    host.style.width = "320px";
    document.body.append(host);

    return () => {
        style.remove();
        host.remove();
    };
});

afterEach(() => {
    host.replaceChildren();
});

/**
 * Draws the markup in the host, with the CSS of its classes, and gives its
 * `data-target` element.
 */
export function draw(html: string): HTMLElement {
    host.innerHTML = html;
    style.textContent = compiler.build(
        [...host.querySelectorAll("*")].flatMap((item) => [...item.classList]),
    );

    return host.querySelector<HTMLElement>("[data-target]") as HTMLElement;
}

/** The markup of a Table with one row of these cells. */
export function tableOf(
    cells: readonly string[],
    part: TablePartType = "cell",
): string {
    const className = tablePartClassName(part, "comfortable");
    const row = cells
        .map((cell) => `<td class="${className}">${cell}</td>`)
        .join("");

    return `<div class="${tableClassName("comfortable")}"><table class="w-full border-collapse"><tbody><tr>${row}</tr></tbody></table></div>`;
}

/** The URL of a picture of this size, in pixels. */
export function pictureUrl(width: number, height: number): string {
    const size = `width="${String(width)}" height="${String(height)}"`;

    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${size}><rect ${size} fill="teal"/></svg>`)}`;
}

/** Many ordinary words, longer than the host is wide. */
export const sentence: string = "Many ordinary words that go on ".repeat(8);
