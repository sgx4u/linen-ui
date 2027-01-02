import type { JSX } from "react";
import {
    FileCodeIcon,
    FileTextIcon,
    FolderIcon,
    ImageIcon,
    PaletteIcon,
} from "lucide-react";

import { TreeViewModule } from "@/components/ui/tree-view-module";

import { Cursor, Panel, Plane, Scene } from "../frame";

const FOLDER = <FolderIcon className="size-4" />;
const CODE = <FileCodeIcon className="size-4" />;

const FILES = [
    {
        value: "src",
        label: "src",
        icon: FOLDER,
        items: [
            {
                value: "components",
                label: "components",
                icon: FOLDER,
                items: [
                    { value: "button", label: "button.tsx", icon: CODE },
                    { value: "dialog", label: "dialog.tsx", icon: CODE },
                    { value: "input", label: "input.tsx", icon: CODE },
                ],
            },
            {
                value: "globals",
                label: "globals.css",
                icon: <PaletteIcon className="size-4" />,
            },
        ],
    },
    {
        value: "public",
        label: "public",
        icon: FOLDER,
        items: [
            {
                value: "logo",
                label: "logo.webp",
                icon: <ImageIcon className="size-4" />,
            },
        ],
    },
    {
        value: "readme",
        label: "README.md",
        icon: <FileTextIcon className="size-4" />,
    },
];

export default function TreeViewScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={4} pattern="lines">
            <Plane x={600} y={368} width={280} scale={1.88} tiltY={18}>
                <Panel className="p-4">
                    <TreeViewModule
                        label="Project files"
                        items={FILES}
                        defaultExpanded={["src", "components", "public"]}
                        defaultValue={["dialog"]}
                    />
                </Panel>
            </Plane>
            <Cursor x={668} y={305} />
        </Scene>
    );
}
