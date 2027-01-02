import type { JSX } from "react";
import { KeyboardIcon } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

const GROUPS = [
    {
        title: "Pages",
        shortcuts: [
            { name: "New page", keys: "alt+n" },
            { name: "Save", keys: "mod+s" },
            { name: "Preview", keys: "shift+p" },
        ],
    },
    {
        title: "Text",
        shortcuts: [
            { name: "Bold", keys: "mod+b" },
            { name: "Italic", keys: "mod+i" },
            { name: "Underline", keys: "mod+u" },
        ],
    },
    {
        title: "Website",
        shortcuts: [
            { name: "Search", keys: "mod+k" },
            { name: "This list", keys: "?" },
            { name: "Close", keys: "esc" },
        ],
    },
];

export function KeyboardShortcutListDemo(): JSX.Element {
    return (
        <Dialog>
            <DialogTrigger variant="outline">
                <KeyboardIcon aria-hidden="true" />
                All shortcuts
                <KeyboardShortcut keys="?" variant="filled" />
            </DialogTrigger>
            <DialogContent size="xl">
                <DialogTitle className="pe-8">Keyboard shortcuts</DialogTitle>
                <DialogDescription>
                    What you can do without the mouse.
                </DialogDescription>
                <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-8 tablet:grid-cols-3">
                    {GROUPS.map(({ title, shortcuts }) => (
                        <section key={title}>
                            <h3 className="text-sm font-semibold">{title}</h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {shortcuts.map(({ name, keys }) => (
                                    <li
                                        key={keys}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        {name}
                                        {/* No button around it, so it only shows the keys. */}
                                        <KeyboardShortcut
                                            keys={keys}
                                            variant="filled"
                                        />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
