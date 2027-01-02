import type { ReactElement } from "react";

import { TreeSelect } from "@/components/ui/tree-select";

const TOPICS = [
    {
        value: "styling",
        label: "Styling",
        children: [
            { value: "theme", label: "Theme colors" },
            { value: "dark", label: "Dark mode" },
            { value: "rtl", label: "Right to left" },
        ],
    },
    {
        value: "accessibility",
        label: "Accessibility",
        children: [
            { value: "keyboard", label: "Keyboard" },
            { value: "focus", label: "Focus" },
            { value: "motion", label: "Reduced motion", disabled: true },
        ],
    },
    {
        value: "setup",
        label: "Setup",
        children: [
            { value: "install", label: "Installation" },
            { value: "update", label: "Updates" },
        ],
    },
];

export function SelectTreeSearchDemo(): ReactElement {
    return (
        <div className="w-full max-w-xs">
            <TreeSelect
                searchable
                leafOnly
                label="Help topic"
                placeholder="Choose a topic"
                items={TOPICS}
            />
        </div>
    );
}
