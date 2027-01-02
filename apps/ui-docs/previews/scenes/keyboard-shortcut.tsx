import type { JSX } from "react";
import {
    CommandIcon,
    CopyIcon,
    EyeIcon,
    FilePlusIcon,
    SaveIcon,
    SearchIcon,
} from "lucide-react";

import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { Panel, Plane, Scene } from "../frame";

const SHORTCUTS = [
    { name: "New page", keys: "alt+n", icon: FilePlusIcon },
    { name: "Save", keys: "mod+s", icon: SaveIcon },
    { name: "Search", keys: "mod+k", icon: SearchIcon },
    { name: "Preview", keys: "shift+p", icon: EyeIcon },
    { name: "Copy", keys: "mod+c", icon: CopyIcon },
];

export default function KeyboardShortcutScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={7} pattern="grid">
            <Plane x={600} y={338} width={340} scale={2.05} rotate={-7}>
                <Panel className="space-y-1 p-3">
                    <p className="flex items-center gap-2 px-2 pb-2 font-semibold">
                        <CommandIcon className="size-4" /> Keyboard shortcuts
                    </p>
                    {SHORTCUTS.map(({ name, keys, icon: Icon }, index) => (
                        <div
                            key={keys}
                            className={`flex h-11 items-center gap-3 rounded-lg px-3 ${index === 2 ? "bg-muted-accent" : ""}`}
                        >
                            <Icon className="size-4 text-muted-foreground" />
                            {name}
                            <KeyboardShortcut
                                keys={keys}
                                variant="filled"
                                size="lg"
                                className="ms-auto"
                            />
                        </div>
                    ))}
                </Panel>
            </Plane>
        </Scene>
    );
}
