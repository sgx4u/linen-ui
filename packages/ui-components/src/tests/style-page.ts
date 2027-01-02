/** Gives what a browser test has mounted the CSS an app has. */

import { onTestFinished } from "vitest";
import { scrollAreaHintClassName } from "../core.js";
import { createCompiler } from "./tailwind.js";

/**
 * Adds the CSS of every class on the page, and of the fades of a region that
 * scrolls, which are drawn later. It goes away after the test. With `phone` a
 * narrow window counts as a phone, although the browser of the tests has a mouse.
 *
 * @example
 * mount(<Table scrollHint />);
 * await stylePage();
 */
export async function stylePage({
    phone = false,
}: { readonly phone?: boolean } = {}): Promise<void> {
    const compiler = await createCompiler();
    const style = document.createElement("style");
    style.textContent = compiler.build([
        ...[...document.querySelectorAll("[class]")].flatMap((item) => [
            ...item.classList,
        ]),
        ...(["left", "right"] as const).flatMap((edge) =>
            scrollAreaHintClassName(edge).split(" "),
        ),
    ]);
    if (phone) {
        style.textContent = style.textContent.replaceAll(
            "(pointer: coarse) and ",
            "",
        );
    }
    document.head.append(style);
    onTestFinished(() => {
        style.remove();
    });
}
