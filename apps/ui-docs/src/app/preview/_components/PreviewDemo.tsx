"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";

/** Renders the demo that the address names, or the first one. */
export function PreviewDemo({
    demos,
}: {
    /** Every demo of an element, by the name of its file. */
    demos: Record<string, ReactNode>;
}): ReactNode {
    const name = useSearchParams().get("demo") ?? "";

    return Object.hasOwn(demos, name) ? demos[name] : Object.values(demos)[0];
}
