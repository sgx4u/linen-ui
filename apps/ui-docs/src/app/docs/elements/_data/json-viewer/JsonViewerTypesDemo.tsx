import type { ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

const BUILD: Record<string, unknown> = {
    name: "docs",
    startedAt: new Date("2026-03-04T09:30:00Z"),
    finishedAt: undefined,
    bytes: BigInt("9007199254740993"),
    cached: false,
    summary: "Built the docs of linen-ui: the installation guide, the styling guide, every element page and the changelog.",
};
// A value that refers back to itself.
BUILD.parent = BUILD;

export function JsonViewerTypesDemo(): ReactElement {
    return (
        <JsonViewer
            label="Build result"
            value={BUILD}
            className="w-full max-w-md"
        />
    );
}
