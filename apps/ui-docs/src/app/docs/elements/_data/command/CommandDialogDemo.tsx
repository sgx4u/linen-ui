"use client";

import { Fragment, type JSX, useState } from "react";
import {
    BellIcon,
    BookOpenIcon,
    CircleHelpIcon,
    CopyIcon,
    FilePlusIcon,
    FolderIcon,
    HouseIcon,
    KeyboardIcon,
    LanguagesIcon,
    LinkIcon,
    LockIcon,
    LogOutIcon,
    type LucideIcon,
    MapIcon,
    MoonIcon,
    PackageIcon,
    PaletteIcon,
    PlusIcon,
    PrinterIcon,
    RefreshCwIcon,
    RocketIcon,
    SearchIcon,
    SettingsIcon,
    ShareIcon,
    TagIcon,
    TrashIcon,
    UserIcon,
    UsersIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { toasts } from "@/components/ui/toast";

type ActionType = {
    name: string;
    Icon: LucideIcon;
    keywords?: Array<string>;
    keys?: string;
    disabled?: boolean;
};

const GROUPS: Array<{ label: string; actions: Array<ActionType> }> = [
    {
        label: "Suggestions",
        actions: [
            {
                name: "Add Button",
                Icon: PlusIcon,
                keywords: ["component", "install"],
            },
            { name: "Get Started", Icon: RocketIcon, keywords: ["setup"] },
            { name: "Update all", Icon: RefreshCwIcon, disabled: true },
        ],
    },
    {
        label: "Go to",
        actions: [
            { name: "Home", Icon: HouseIcon },
            { name: "Components", Icon: FolderIcon, keywords: ["elements"] },
            { name: "Installation", Icon: PackageIcon, keywords: ["init"] },
            { name: "Roadmap", Icon: MapIcon, keywords: ["plans"] },
            { name: "Contributing", Icon: UsersIcon, keywords: ["people"] },
            { name: "Releases", Icon: TagIcon },
        ],
    },
    {
        label: "button.tsx",
        actions: [
            { name: "New file", Icon: FilePlusIcon, keys: "alt+n" },
            { name: "Update", Icon: RefreshCwIcon, keys: "alt+u" },
            { name: "Open the docs", Icon: BookOpenIcon, keys: "alt+d" },
            { name: "Duplicate", Icon: CopyIcon },
            { name: "Copy import", Icon: LinkIcon, keys: "alt+c" },
            { name: "Share", Icon: ShareIcon },
            { name: "Print", Icon: PrinterIcon },
            { name: "Remove", Icon: TrashIcon, keywords: ["delete"] },
        ],
    },
    {
        label: "Settings",
        actions: [
            { name: "User", Icon: UserIcon, keys: "mod+u" },
            { name: "Configuration", Icon: SettingsIcon, keys: "mod+shift+c" },
            { name: "Styling", Icon: PaletteIcon, keys: "mod+p" },
            { name: "Notifications", Icon: BellIcon, keywords: ["alerts"] },
            { name: "Password", Icon: LockIcon, keywords: ["security"] },
            { name: "Language", Icon: LanguagesIcon },
            { name: "Dark theme", Icon: MoonIcon, keywords: ["appearance"] },
        ],
    },
    {
        label: "Help",
        actions: [
            { name: "Search the docs", Icon: SearchIcon },
            { name: "Keyboard shortcuts", Icon: KeyboardIcon },
            { name: "Report an issue", Icon: CircleHelpIcon },
            { name: "Log out", Icon: LogOutIcon },
        ],
    },
];

export function CommandDialogDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [opening, setOpening] = useState(0);

    return (
        <>
            <Button
                variant="outline"
                className="w-72 justify-start font-normal text-muted-foreground"
                onClick={() => {
                    // A new key, so the search is empty each time it opens.
                    setOpening(opening + 1);
                    setOpen(true);
                }}
            >
                <SearchIcon />
                Search or run a command...
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent aria-label="Command palette" className="p-0">
                    <Command
                        key={opening}
                        onSelect={({ value }) => {
                            setOpen(false);
                            toasts.add({ title: value, status: "success" });
                        }}
                    >
                        <CommandInput
                            aria-label="Commands"
                            placeholder="Type a command or search..."
                        />
                        <CommandList aria-label="Commands">
                            <CommandEmpty>No results found.</CommandEmpty>
                            {GROUPS.map(({ label, actions }, index) => (
                                <Fragment key={label}>
                                    {index > 0 && <CommandSeparator />}
                                    <CommandGroup>
                                        <CommandGroupLabel>
                                            {label}
                                        </CommandGroupLabel>
                                        {actions.map(
                                            ({
                                                name,
                                                Icon,
                                                keywords,
                                                keys,
                                                disabled,
                                            }) => (
                                                <CommandItem
                                                    key={name}
                                                    value={name}
                                                    keywords={keywords}
                                                    disabled={disabled}
                                                >
                                                    <Icon />
                                                    {name}
                                                    {keys && (
                                                        <KeyboardShortcut
                                                            keys={keys}
                                                        />
                                                    )}
                                                </CommandItem>
                                            ),
                                        )}
                                    </CommandGroup>
                                </Fragment>
                            ))}
                        </CommandList>
                    </Command>
                </DialogContent>
            </Dialog>
        </>
    );
}
