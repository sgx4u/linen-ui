import type { JSX } from "react";
import {
    FileCodeIcon,
    FileTextIcon,
    FolderIcon,
    ImageIcon,
    PaletteIcon,
} from "lucide-react";

import { TreeViewModule } from "@/components/ui/tree-view-module";

const FOLDER = <FolderIcon className="size-4" aria-hidden="true" />;
const CODE = <FileCodeIcon className="size-4" aria-hidden="true" />;

export function TreeViewModuleDemo(): JSX.Element {
    return (
        <TreeViewModule
            className="max-w-sm"
            defaultExpanded={["src", "components"]}
            defaultValue={["button"]}
            label="Project files"
            items={[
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
                                {
                                    value: "button",
                                    label: "button.tsx",
                                    icon: CODE,
                                },
                                {
                                    value: "input",
                                    label: "input.tsx",
                                    icon: CODE,
                                },
                            ],
                        },
                        {
                            value: "globals",
                            label: "globals.css",
                            icon: (
                                <PaletteIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            ),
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
                            icon: (
                                <ImageIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            ),
                        },
                    ],
                },
                {
                    value: "readme",
                    label: "README.md",
                    icon: (
                        <FileTextIcon className="size-4" aria-hidden="true" />
                    ),
                },
            ]}
        />
    );
}
