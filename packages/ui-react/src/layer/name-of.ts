/** The accessible name that the page around a control gives it. */

/**
 * What has words that are not those of a name: a control, its layer, and what a
 * screen reader does not read, such as the mark of a required Field.
 */
const notWords = "button, input, select, textarea, [popover], [aria-hidden=true]";

/** Reads the text of `node`, without what is no word of a name. */
function wordsOf(node: Node | null): string {
    if (node?.nodeType === Node.TEXT_NODE) return (node as Text).data;
    // A comment has no selectors to match and no children.
    if (!node || (node as Partial<Element>).matches?.(notWords)) return "";

    return Array.from(node.childNodes, wordsOf).join("");
}

/** Reads the words of several elements, with a space between. */
function wordsOfAll(nodes: Iterable<Node | null> = []): string {
    return Array.from(nodes, wordsOf).join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Reads the words that name a control: the text of the elements its
 * `aria-labelledby` names, or else its `aria-label`, or else the text of its
 * native labels. It gives an empty text when it has none of them.
 *
 * The words of several elements have a space between. Those of a control, such as
 * its value, of a layer and of what is `aria-hidden` are never read, so a label around the control gives
 * only its own words.
 *
 * A layer that a control opens takes its name from here. Pointing at the control
 * with `aria-labelledby` would not do, because a browser may read the value of a
 * `combobox` in place of its name.
 *
 * @example
 * nameOf(document.querySelector("#country"));
 */
export function nameOf(control: HTMLElement | null): string {
    return (
        wordsOfAll(
            control
                ?.getAttribute("aria-labelledby")
                ?.split(" ")
                .map((id) => document.getElementById(id)),
        ) ||
        control?.getAttribute("aria-label") ||
        wordsOfAll((control as Partial<HTMLButtonElement> | null)?.labels ?? [])
    );
}
