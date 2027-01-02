import type { ReactElement } from "react";
import { FileTextIcon, FolderIcon } from "lucide-react";

import { TreeSelect } from "@/components/ui/tree-select";

const PAGES = [
    {
        value: "guides",
        label: "Guides",
        icon: <FolderIcon className="size-4" />,
        children: [
            {
                value: "installation",
                label: "Installation",
                icon: <FileTextIcon className="size-4" />,
            },
            {
                value: "styling",
                label: "Styling",
                icon: <FileTextIcon className="size-4" />,
            },
        ],
    },
    {
        value: "elements",
        label: "Elements",
        icon: <FolderIcon className="size-4" />,
        children: [
            {
                value: "forms",
                label: "Forms",
                icon: <FolderIcon className="size-4" />,
                children: [
                    { value: "input", label: "Input" },
                    { value: "select", label: "Select" },
                ],
            },
            {
                value: "overlays",
                label: "Overlays",
                icon: <FolderIcon className="size-4" />,
                children: [
                    { value: "dialog", label: "Dialog" },
                    { value: "popover", label: "Popover" },
                ],
            },
        ],
    },
];

export function SelectTreeDemo(): ReactElement {
    return (
        <div className="w-full max-w-xs">
            <TreeSelect
                label="Parent page"
                placeholder="Choose a page"
                items={PAGES}
                defaultValue="select"
            />
        </div>
    );
}
