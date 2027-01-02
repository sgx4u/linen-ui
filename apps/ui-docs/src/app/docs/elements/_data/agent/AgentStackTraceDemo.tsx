"use client";

import type { JSX } from "react";

import { Agent, AgentStackTrace } from "@/components/ui/agent";

const TRACE = `TypeError: Cannot read properties of undefined (reading 'name')
    at ComponentCard (/my-app/src/component-card.tsx:18:31)
    at renderWithHooks (/my-app/node_modules/react-dom/cjs/react-dom.js:5529:24)
    at updateComponent (/my-app/node_modules/react-dom/cjs/react-dom.js:8897:19)
    at beginWork (/my-app/node_modules/react-dom/cjs/react-dom.js:10522:18)
    at ComponentList (/my-app/src/component-list.tsx:42:12)`;

export function AgentStackTraceDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentStackTrace
                trace={TRACE}
                defaultOpen
                frameHref={({ file, line }) =>
                    `vscode://file${file}:${String(line)}`
                }
            />
        </Agent>
    );
}
