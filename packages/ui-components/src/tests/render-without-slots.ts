import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/**
 * The server HTML of a Component without its `data-slot` names, so a test of the
 * markup shows only what it is about. `data-slot-node.test.ts` checks the names.
 *
 * @example
 * renderWithoutSlots(createElement(Grid)); // '<div class="grid …"></div>'
 */
export function renderWithoutSlots(node: ReactNode): string {
    return renderToStaticMarkup(node).replaceAll(/ data-slot="[^"]*"/g, "");
}
