/**
 * The URL rule for the URL Props a Component renders: the one a Batch
 * applies, so JSX cannot render what a Page document cannot hold.
 */

import { isUnsafeUrl } from "@linen-ui/core";

declare const process: { readonly env: { readonly NODE_ENV?: string } };

const warned = new Set<string>();

/**
 * Drops a URL that can run script, so it is not rendered.
 *
 * The rule is the one a Batch applies: `javascript:`, `vbscript:` and a
 * `data:` URL that is not an image are refused, read without spaces and
 * control characters. Every other string, relative ones included, is
 * returned as it is, and `undefined` stays `undefined`. In development the
 * first refusal for each Prop name is warned about.
 *
 * @returns `url`, or `undefined` when it is refused.
 *
 * @example
 * const href = safeUrl(props.href, "href");
 */
export function safeUrl(
    url: string | undefined,
    prop: string,
): string | undefined {
    if (url === undefined || !isUnsafeUrl(url)) return url;

    if (!warned.has(prop) && isDevelopment()) {
        warned.add(prop);
        console.warn(`The "${prop}" URL can run script, so it is not used.`);
    }

    return undefined;
}

/**
 * Whether this is not a production build. A bundler replaces the
 * expression; with no bundler and no `process` it throws, which counts as
 * production.
 */
function isDevelopment(): boolean {
    try {
        // The consumer's bundler sets it; it is no input of this build.
        // eslint-disable-next-line turbo/no-undeclared-env-vars
        return process.env.NODE_ENV !== "production";
    } catch {
        return false;
    }
}
