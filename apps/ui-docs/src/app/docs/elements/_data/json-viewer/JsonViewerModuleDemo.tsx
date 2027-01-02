import type { ReactElement } from "react";

import { JsonViewerModule } from "@/components/ui/json-viewer";

const CONFIG = `{
    "framework": "next",
    "typescript": true,
    "components": "src/components/ui",
    "alias": "@/components/ui",
    "css": "src/app/globals.css",
    "registry": "https://registry.linen-ui.com",
    "installed": {
        "button": {
            "version": "1.0.0",
            "hash": "e9c1bf14d38b",
            "needs": []
        }
    }
}`;

export function JsonViewerModuleDemo(): ReactElement {
    return (
        <JsonViewerModule
            label="linen.config.json"
            json={CONFIG}
            className="w-full max-w-md"
        />
    );
}
