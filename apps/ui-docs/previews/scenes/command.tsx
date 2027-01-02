import type { JSX } from "react";
import {
    CopyIcon,
    FileCodeIcon,
    PaletteIcon,
    PlusIcon,
    RefreshCwIcon,
} from "lucide-react";

import { CommandModule } from "@/components/ui/command-module";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

export const actions = [
    { type: "hover", target: "[role=option] >> nth=1" },
] as const;

export default function CommandScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={1} pattern="grid">
            <Plane x={600} y={345} width={440} scale={1.85}>
                <CommandModule
                    label="Actions"
                    placeholder="What do you want to do?"
                    className={`border ${FLOAT_SHADOW}`}
                    options={[
                        {
                            value: "add",
                            label: "Add a component",
                            icon: <PlusIcon />,
                            hint: <KeyboardShortcut keys="alt+n" />,
                            group: "Components",
                        },
                        {
                            value: "update",
                            label: "Update a component",
                            icon: <RefreshCwIcon />,
                            hint: <KeyboardShortcut keys="alt+u" />,
                            group: "Components",
                        },
                        {
                            value: "theme",
                            label: "Change the theme",
                            icon: <PaletteIcon />,
                            group: "Components",
                        },
                        {
                            value: "import",
                            label: "Copy the import",
                            icon: <CopyIcon />,
                            hint: <KeyboardShortcut keys="alt+c" />,
                            group: "Current file",
                        },
                        {
                            value: "source",
                            label: "Open the source",
                            icon: <FileCodeIcon />,
                            group: "Current file",
                        },
                    ]}
                />
            </Plane>
            <Cursor x={800} y={320} />
        </Scene>
    );
}
