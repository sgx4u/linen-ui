import type { JSX } from "react";
import {
    BellIcon,
    CopyIcon,
    DownloadIcon,
    FileIcon,
    FileCogIcon,
    FilePlusIcon,
    FolderOpenIcon,
    LinkIcon,
    LogOutIcon,
    MessageCircleIcon,
    PaletteIcon,
    PuzzleIcon,
    RefreshCwIcon,
    SaveIcon,
    SettingsIcon,
    ShieldCheckIcon,
    SlidersHorizontalIcon,
    TrashIcon,
    UserPlusIcon,
    UsersIcon,
    ScreenShareIcon,
} from "lucide-react";

import {
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "@/components/ui/menubar";

export function MenubarIconsDemo(): JSX.Element {
    return (
        <Menubar label="Project">
            <MenubarMenu>
                <MenubarTrigger>
                    <FileIcon className="size-4" aria-hidden="true" />
                    File
                </MenubarTrigger>
                <MenubarContent className="w-60">
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+n" />}>
                        <FilePlusIcon className="size-4" aria-hidden="true" />
                        New component
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+o" />}>
                        <FolderOpenIcon className="size-4" aria-hidden="true" />
                        Open…
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+s" />}>
                        <SaveIcon className="size-4" aria-hidden="true" />
                        Save
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <RefreshCwIcon className="size-4" aria-hidden="true" />
                        Update
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <DownloadIcon className="size-4" aria-hidden="true" />
                        Download
                    </DropdownMenuItem>
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+d" />}>
                        <CopyIcon className="size-4" aria-hidden="true" />
                        Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem tone="danger">
                        <TrashIcon className="size-4" aria-hidden="true" />
                        Remove
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>
                    <UsersIcon className="size-4" aria-hidden="true" />
                    Team
                </MenubarTrigger>
                <MenubarContent className="w-60">
                    <DropdownMenuItem>
                        <UserPlusIcon className="size-4" aria-hidden="true" />
                        Invite people…
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <UsersIcon className="size-4" aria-hidden="true" />
                        Members
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <LinkIcon className="size-4" aria-hidden="true" />
                        Copy invite link
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+j" />}>
                        <MessageCircleIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                        Comments
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <ScreenShareIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                        Share a preview
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>
                    <SettingsIcon className="size-4" aria-hidden="true" />
                    Settings
                </MenubarTrigger>
                <MenubarContent className="w-60">
                    <DropdownMenuItem hint={<KeyboardShortcut keys="mod+," />}>
                        <SlidersHorizontalIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                        Preferences
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <PuzzleIcon className="size-4" aria-hidden="true" />
                        Components
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <PaletteIcon className="size-4" aria-hidden="true" />
                        Theme
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <BellIcon className="size-4" aria-hidden="true" />
                        Update notices
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <FileCogIcon className="size-4" aria-hidden="true" />
                        Configuration
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <ShieldCheckIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                        Security
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <LogOutIcon className="size-4" aria-hidden="true" />
                        Close project
                    </DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
        </Menubar>
    );
}
