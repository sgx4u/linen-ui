"use client";

import type { UrlPatchType } from "@/app/_types/url.type";

/**
 * Changes the search params of the address with the History API, so no page is
 * loaded for it. What it needs is large, so it is loaded at the first change, and
 * no page waits for it.
 */
export async function replaceUrl(patch: UrlPatchType): Promise<void> {
    const { setQueryParameters } = await import("@sgx4u/http");
    const { hash, pathname, search } = window.location;
    const nextHref = setQueryParameters({
        url: `${pathname}${search}`,
        parameters: Object.fromEntries([
            ...(patch.delete ?? []).map((name) => [name, null] as const),
            // An empty value takes the param away.
            ...Object.entries(patch.add ?? {}).map(
                ([name, value]) => [name, value || null] as const,
            ),
        ]),
    });
    if (nextHref === `${pathname}${search}`) return;

    window.history.replaceState(window.history.state, "", `${nextHref}${hash}`);
}
