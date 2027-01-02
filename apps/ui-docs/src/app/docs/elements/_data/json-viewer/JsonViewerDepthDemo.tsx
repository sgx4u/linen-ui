import type { ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

const THEME = {
    colors: {
        primary: { light: "#2563eb", dark: "#60a5fa" },
        danger: { light: "#dc2626", dark: "#f87171" },
    },
    radius: { control: "6px", box: "12px" },
    "font family": "Inter",
};

export function JsonViewerDepthDemo(): ReactElement {
    return (
        <JsonViewer
            label="Theme"
            value={THEME}
            defaultExpandedDepth={Infinity}
            className="w-full max-w-md"
        />
    );
}
