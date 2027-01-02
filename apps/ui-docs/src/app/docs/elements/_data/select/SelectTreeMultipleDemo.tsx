"use client";

import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { TreeSelect } from "@/components/ui/tree-select";

const COMPONENTS = [
    {
        value: "forms",
        label: "Forms",
        children: [
            { value: "button", label: "Button" },
            { value: "input", label: "Input" },
            { value: "select", label: "Select" },
        ],
    },
    {
        value: "layout",
        label: "Layout",
        children: [
            { value: "card", label: "Card" },
            { value: "grid", label: "Grid" },
            { value: "stack", label: "Stack" },
        ],
    },
];

export function SelectTreeMultipleDemo(): ReactElement {
    const [sent, setSent] = useState("");

    return (
        <form
            className="flex w-full max-w-xs flex-col gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setSent(data.getAll("component").join(", "));
            }}
        >
            <TreeSelect
                multiple
                required
                label="Components to add"
                name="component"
                items={COMPONENTS}
                defaultValue={["button", "input", "card"]}
                defaultExpanded={["forms"]}
            />
            <Button type="submit" className="self-start">
                Add to the app
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
                {sent && `Sent: ${sent}`}
            </p>
        </form>
    );
}
