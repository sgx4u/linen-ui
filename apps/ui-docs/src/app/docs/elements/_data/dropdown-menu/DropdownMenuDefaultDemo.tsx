"use client";

import { type JSX, useState } from "react";
import {
    BookOpenIcon,
    ChevronsUpDownIcon,
    CircleDotIcon,
    FolderIcon,
    HouseIcon,
    LogOutIcon,
    PaletteIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { AvatarModule } from "@/components/ui/avatar-module";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const PROJECTS = [
    { name: "Docs website", picture: 90 },
    { name: "Component library", picture: 85 },
    { name: "Release notes", picture: 62 },
];

const STATUSES = [
    { name: "Available", color: "bg-success" },
    { name: "Busy", color: "bg-danger" },
    { name: "Away", color: "bg-warn" },
];

export function DropdownMenuDefaultDemo(): JSX.Element {
    const [projectName, setProjectName] = useState(PROJECTS[0]!.name);
    const [statusName, setStatusName] = useState(STATUSES[0]!.name);
    const project = PROJECTS.find(({ name }) => name === projectName)!;
    const status = STATUSES.find(({ name }) => name === statusName)!;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                variant="outline"
                className="h-auto w-72 justify-start gap-2 rounded-xl p-2 pe-3 text-start"
            >
                <span className="relative flex">
                    <AvatarModule
                        name={project.name}
                        src={`${URLS.IMAGE_URLS.NATURE}/${project.picture}.webp`}
                    />
                    <span
                        aria-hidden="true"
                        className={cn(
                            "absolute inset-e-0 bottom-0 size-3 rounded-full border-2 border-background",
                            status.color,
                        )}
                    />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate">{project.name}</span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                        SGX4U · {status.name}
                    </span>
                </span>
                <ChevronsUpDownIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72">
                <DropdownMenuLabel>My account</DropdownMenuLabel>
                <DropdownMenuSub
                    label={
                        <>
                            <FolderIcon aria-hidden="true" className="size-4" />
                            Switch project
                        </>
                    }
                >
                    <DropdownMenuRadioGroup
                        label="Project"
                        value={projectName}
                        onValueChange={setProjectName}
                    >
                        {PROJECTS.map(({ name, picture }) => (
                            <DropdownMenuRadioItem key={name} value={name}>
                                <AvatarModule
                                    name={name}
                                    size="xs"
                                    src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                                />
                                {name}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuSub>
                <DropdownMenuSub
                    label={
                        <>
                            <CircleDotIcon
                                aria-hidden="true"
                                className="size-4"
                            />
                            Set a status
                        </>
                    }
                >
                    <DropdownMenuRadioGroup
                        label="Status"
                        value={statusName}
                        onValueChange={setStatusName}
                    >
                        {STATUSES.map(({ name, color }) => (
                            <DropdownMenuRadioItem key={name} value={name}>
                                <span
                                    aria-hidden="true"
                                    className={cn("size-2 rounded-full", color)}
                                />
                                {name}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Go to</DropdownMenuLabel>
                <DropdownMenuItem href="/">
                    <HouseIcon aria-hidden="true" className="size-4" />
                    Home
                </DropdownMenuItem>
                <DropdownMenuItem href="/docs">
                    <BookOpenIcon aria-hidden="true" className="size-4" />
                    Docs
                </DropdownMenuItem>
                <DropdownMenuItem href="/docs/styling">
                    <PaletteIcon aria-hidden="true" className="size-4" />
                    Styling
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    tone="danger"
                    hint={<KeyboardShortcut keys="ctrl+shift+q" />}
                    onSelect={() => {
                        toasts.add({ title: "You are signed out" });
                    }}
                >
                    <LogOutIcon aria-hidden="true" className="size-4" />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
