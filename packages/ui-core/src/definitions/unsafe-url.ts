/**
 * The URL rule. It imports nothing, so a bundle that needs only this
 * rule takes nothing else.
 */

/**
 * Whether a URL can run script when it is followed or loaded: a `javascript:`
 * or `vbscript:` URL, or a `data:` URL that is not an image.
 *
 * An SVG `data:` image is not unsafe, because an `img` runs no script in it. An
 * `iframe` does, so this rule is not enough for a URL that a frame loads.
 *
 * The scheme is read without case. Every character up to U+0020 is removed
 * first, because a browser ignores such characters at the ends of a URL and
 * ignores tabs and line breaks anywhere in it.
 *
 * @example
 * isUnsafeUrl(" Java\tScript:alert(1)"); // true
 * isUnsafeUrl("data:image/png;base64,AAAA"); // false
 * @see {@link defineComponent} Rejects a `url` Prop default that is unsafe.
 */
export function isUnsafeUrl(value: string): boolean {
    const compactUrl = value.replace(/[^!-\uffff]+/g, "").toLowerCase();

    return (
        /^(javascript|vbscript):/.test(compactUrl) ||
        (compactUrl.startsWith("data:") &&
            !compactUrl.startsWith("data:image/"))
    );
}
