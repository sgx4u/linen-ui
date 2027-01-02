"use client";

import { type JSX, useState } from "react";
import {
    CalendarDaysIcon,
    ListPlusIcon,
    MessageSquareIcon,
    MousePointerClickIcon,
    PlusIcon,
    SquareTerminalIcon,
    Table2Icon,
    XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
} from "@/components/ui/drawer";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toasts } from "@/components/ui/toast";

const COMPONENTS = [
    {
        icon: Table2Icon,
        slug: "data-table",
        name: "Data Table",
        use: "Sort and filter rows",
    },
    {
        icon: CalendarDaysIcon,
        slug: "calendar",
        name: "Calendar",
        use: "Pick a day",
    },
    {
        icon: SquareTerminalIcon,
        slug: "command",
        name: "Command",
        use: "Search and run",
    },
    {
        icon: MessageSquareIcon,
        slug: "popover",
        name: "Popover",
        use: "A small panel",
    },
    {
        icon: MousePointerClickIcon,
        slug: "button",
        name: "Button",
        use: "Start an action",
    },
];

const MANAGERS = [
    { value: "pnpm", runs: "pnpm dlx" },
    { value: "npm", runs: "npx" },
    { value: "yarn", runs: "yarn dlx" },
    { value: "bun", runs: "bunx" },
];

export function DrawerNestedDemo(): JSX.Element {
    const [slugs, setSlugs] = useState(["data-table", "calendar", "command"]);
    const [manager, setManager] = useState("pnpm");
    const chosen = COMPONENTS.filter(({ slug }) => slugs.includes(slug));
    const others = COMPONENTS.filter(({ slug }) => !slugs.includes(slug));
    const runs = MANAGERS.find(({ value }) => value === manager)?.runs;
    const command = `${runs} linen-ui@latest add ${slugs.join(" ")}`;

    return (
        <Drawer>
            <DialogTrigger variant="outline">
                <ListPlusIcon aria-hidden="true" />
                Components to add
                <Badge size="sm" variant="secondary">
                    {slugs.length}
                </Badge>
            </DialogTrigger>
            <DrawerContent side="right">
                <DrawerHeader>
                    <DialogTitle>Components to add</DialogTitle>
                    <DialogDescription>
                        Collect them here, then add them with one command.
                    </DialogDescription>
                </DrawerHeader>
                <DrawerBody>
                    {chosen.length === 0 && (
                        <p className="rounded-xl border border-dashed p-3 text-center text-sm text-muted-foreground">
                            The list is empty.
                        </p>
                    )}
                    <ul className="space-y-2">
                        {chosen.map(({ icon: Icon, slug, name, use }) => (
                            <li
                                key={slug}
                                className="flex items-center gap-2 rounded-xl border p-3"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary-accent text-secondary-dark">
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                        {name}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {use}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`Remove ${name}`}
                                    onClick={() =>
                                        setSlugs(
                                            slugs.filter(
                                                (item) => item !== slug,
                                            ),
                                        )
                                    }
                                >
                                    <XIcon aria-hidden="true" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                    {others.length > 0 && (
                        <>
                            <h3 className="mbs-6 text-xs font-medium">
                                Often used with them
                            </h3>
                            <ul className="mbs-1.5 flex flex-wrap gap-2">
                                {others.map(({ slug, name }) => (
                                    <li key={slug}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            aria-label={`Add ${name}`}
                                            onClick={() =>
                                                setSlugs([...slugs, slug])
                                            }
                                        >
                                            <PlusIcon aria-hidden="true" />
                                            {name}
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </DrawerBody>
                <DrawerFooter>
                    <Drawer>
                        <DialogTrigger disabled={slugs.length === 0}>
                            Get the command
                        </DialogTrigger>
                        <DrawerContent side="right">
                            <DrawerHeader>
                                <DialogTitle>Your command</DialogTitle>
                                <DialogDescription>
                                    The list waits behind this Drawer.
                                </DialogDescription>
                            </DrawerHeader>
                            <DrawerBody>
                                <RadioGroup
                                    label="Package manager"
                                    variant="card"
                                    className="grid w-full grid-cols-2 gap-2"
                                    value={manager}
                                    onValueChange={setManager}
                                >
                                    {MANAGERS.map(({ value }) => (
                                        <RadioGroupItem
                                            key={value}
                                            value={value}
                                            className="justify-start"
                                        >
                                            {value}
                                        </RadioGroupItem>
                                    ))}
                                </RadioGroup>
                                <p className="mbs-3 rounded-xl border bg-muted-accent p-3 font-mono text-sm wrap-break-word">
                                    {command}
                                </p>
                                <p className="mbs-1.5 text-xs text-muted-foreground">
                                    Run it in the folder of your project. The
                                    files it adds are yours to edit.
                                </p>
                            </DrawerBody>
                            <DrawerFooter>
                                <DialogClose
                                    onClick={() => {
                                        void navigator.clipboard
                                            .writeText(command)
                                            .then(() => {
                                                toasts.add({
                                                    title: "Command copied",
                                                    status: "success",
                                                });
                                            });
                                    }}
                                >
                                    Copy the command
                                </DialogClose>
                                <DialogClose variant="outline">
                                    Back to the list
                                </DialogClose>
                            </DrawerFooter>
                        </DrawerContent>
                    </Drawer>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
