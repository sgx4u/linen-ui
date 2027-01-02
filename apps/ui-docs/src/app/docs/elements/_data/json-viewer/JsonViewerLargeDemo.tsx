import type { ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

const ROWS = Array.from({ length: 2500 }, (_, index) => ({
    id: index + 1,
    page: `/docs/page-${index + 1}`,
}));

export function JsonViewerLargeDemo(): ReactElement {
    return (
        <JsonViewer
            label="Page index"
            value={ROWS}
            className="max-h-80 w-full max-w-md overflow-auto"
        />
    );
}
