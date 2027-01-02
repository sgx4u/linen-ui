import type { ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

const PAGE = {
    title: "Linen UI docs",
    published: true,
    version: 3,
    sections: [
        { heading: "Installation", path: "/docs/installation" },
        { heading: "Styling", path: "/docs/styling" },
    ],
    author: { role: "Docs Writer", team: "SGX4U" },
    reviewer: null,
};

export function JsonViewerDefaultDemo(): ReactElement {
    return (
        <JsonViewer
            label="Page data"
            value={PAGE}
            className="w-full max-w-md"
        />
    );
}
