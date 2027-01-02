"use client";

import { useState, type ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";
import { Textarea } from "@/components/ui/textarea";

const START = `{ "page": "Elements", "tags": ["forms", "layout"] }`;

/** The value of the text, or nothing while it is not JSON. */
function parse(text: string): { readonly value: unknown } | undefined {
    try {
        return { value: JSON.parse(text) as unknown };
    } catch {
        return undefined;
    }
}

export function JsonViewerEditorDemo(): ReactElement {
    const [text, setText] = useState(START);
    const parsed = parse(text);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Textarea
                label="Your JSON"
                value={text}
                rows={3}
                spellCheck={false}
                state={parsed ? "none" : "danger"}
                onChange={(event) => {
                    setText(event.currentTarget.value);
                }}
            />
            {parsed ? (
                <JsonViewer
                    label="Read from the text"
                    value={parsed.value}
                    defaultExpandedDepth={2}
                />
            ) : (
                <p role="status" className="text-sm text-muted-foreground">
                    This is not valid JSON yet.
                </p>
            )}
        </div>
    );
}
