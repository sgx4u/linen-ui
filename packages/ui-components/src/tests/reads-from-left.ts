/** Reads which way the browser drew a name. */

/**
 * Whether the first character of the words `name` in `host` is drawn left of the
 * second, as in a file name, also on a page that reads right to left.
 *
 * @throws {Error} When no text in `host` is `name` alone.
 * @example
 * readsFromLeft(host, ".gitignore");
 */
export function readsFromLeft(host: Element, name: string): boolean {
    const texts = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
        const text = texts.currentNode as Text;
        if (text.data !== name) continue;

        const [first, second] = [0, 1].map((at) => {
            const range = document.createRange();
            range.setStart(text, at);
            range.setEnd(text, at + 1);

            return range.getBoundingClientRect().left;
        }) as [number, number];

        return first < second;
    }

    throw new Error(`No text is "${name}".`);
}
