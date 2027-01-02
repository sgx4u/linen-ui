import type { JSX, ReactNode } from "react";
import { PartyPopper } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
    type DialogContentPropsType,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { RadioGroup } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { URLS } from "@/constants/url.constant";

const SETS = [
    {
        name: "Basics",
        count: "3 components",
        note: "For trying things out",
        features: ["Button", "Card", "Input"],
    },
    {
        name: "Forms",
        count: "6 components",
        note: "For pages with forms",
        features: ["Form, Field", "Input, Select", "Checkbox, Switch"],
        suggested: true,
    },
    {
        name: "Everything",
        count: "All of them",
        note: "For a whole app",
        features: ["All elements", "All modules", "Ready layouts"],
    },
];

const SHORTCUTS = [
    { name: "Search", keys: "mod+k" },
    { name: "New page", keys: "mod+n" },
    { name: "Save", keys: "mod+s" },
    { name: "Undo", keys: "mod+z" },
];

const DIALOGS: readonly {
    size: DialogContentPropsType["size"];
    label: string;
    title: string;
    description: string;
    content: ReactNode;
    action: string;
}[] = [
    {
        size: "xs",
        label: "Extra Small",
        title: "Components added",
        description: "The source code is now in your app.",
        content: (
            <div className="flex flex-col items-center gap-3 rounded-xl bg-success-accent p-3 text-success-dark">
                <PartyPopper className="size-10" aria-hidden="true" />
                <p className="text-2xl font-semibold text-foreground tabular-nums">
                    6 files
                </p>
            </div>
        ),
        action: "View files",
    },
    {
        size: "sm",
        label: "Small",
        title: "Name your theme",
        description: "It becomes the title of the colors in globals.css.",
        content: (
            <Input aria-label="Name of the theme" placeholder="Quiet Harbor" />
        ),
        action: "Save theme",
    },
    {
        size: "md",
        label: "Default",
        title: "Create project",
        description: "A project holds your pages, components and theme.",
        content: (
            <div className="space-y-4">
                <Input label="Name" placeholder="My docs site" />
                <Input label="Address" placeholder="my-docs-site" />
                <RadioGroup
                    label="Who can see it"
                    variant="card"
                    size="sm"
                    className="grid w-full mobile:grid-cols-2"
                    defaultValue="Everyone on my team"
                    options={["Everyone on my team", "Only people I invite"]}
                />
            </div>
        ),
        action: "Create project",
    },
    {
        size: "lg",
        label: "Large",
        title: "Choose what to add",
        description: "You can add or remove components later.",
        content: (
            <ul className="grid gap-4 mobile:grid-cols-3">
                {SETS.map(({ name, count, note, features, suggested }) => (
                    <li
                        key={name}
                        className={`relative rounded-xl border p-3 ${suggested ? "border-primary bg-muted-accent" : ""}`}
                    >
                        {suggested && (
                            <Badge
                                size="sm"
                                className="absolute inset-e-3 -top-2.5"
                            >
                                Suggested
                            </Badge>
                        )}
                        <h3 className="text-sm font-semibold">{name}</h3>
                        <p className="text-xs text-muted-foreground">{note}</p>
                        <p className="mbs-3 text-sm font-medium">{count}</p>
                        <ul className="mbs-3 space-y-2 text-sm">
                            {features.map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-center gap-1.5"
                                >
                                    <Icon
                                        name="check"
                                        size="sm"
                                        className="text-success-dark"
                                    />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        ),
        action: "Continue with Forms",
    },
    {
        size: "xl",
        label: "Extra Large",
        title: "Picture details",
        description: "These words help people who cannot see the picture.",
        content: (
            <div className="grid gap-6 tablet:grid-cols-2">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/45.webp`}
                    alt="A pier that leads to a calm lake"
                    className="h-52 w-full rounded-xl object-cover tablet:h-full"
                />
                <div className="space-y-4">
                    <Input label="File name" defaultValue="calm-lake.webp" />
                    <Textarea
                        label="Description"
                        rows={3}
                        defaultValue="A pier that leads to a calm lake"
                    />
                    <dl className="grid grid-cols-2 gap-y-2 text-sm">
                        <dt className="text-muted-foreground">Size</dt>
                        <dd className="text-end">800 × 450</dd>
                        <dt className="text-muted-foreground">File size</dt>
                        <dd className="text-end">25 KB</dd>
                        <dt className="text-muted-foreground">Used on</dt>
                        <dd className="text-end">Home, Roadmap</dd>
                    </dl>
                </div>
            </div>
        ),
        action: "Save picture",
    },
    {
        size: "fit",
        label: "Fit",
        title: "Keyboard shortcuts",
        description: "As wide as its content.",
        content: (
            <ul className="divide-y divide-border text-sm">
                {SHORTCUTS.map(({ name, keys }) => (
                    <li
                        key={name}
                        className="flex items-center justify-between gap-16 py-2"
                    >
                        {name}
                        <KeyboardShortcut keys={keys} variant="filled" />
                    </li>
                ))}
            </ul>
        ),
        action: "Got it",
    },
];

export function DialogSizesDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            {DIALOGS.map(
                ({ size, label, title, description, content, action }) => (
                    <Dialog key={size}>
                        <DialogTrigger>{label}</DialogTrigger>
                        <DialogContent
                            size={size}
                            className="max-h-[calc(100dvh-2rem)] flex-col overflow-hidden open:flex"
                        >
                            <DialogTitle className="pe-8">{title}</DialogTitle>
                            <DialogDescription>{description}</DialogDescription>
                            <div className="-mx-6 min-h-0 flex-1 overflow-y-auto px-6 py-3">
                                {content}
                            </div>
                            <div className="mbs-3 flex flex-wrap items-center justify-end gap-2">
                                <DialogClose variant="ghost">Close</DialogClose>
                                <DialogClose>{action}</DialogClose>
                            </div>
                            <DialogClose
                                variant="ghost"
                                size="icon-sm"
                                className="absolute inset-e-3 top-3"
                            />
                        </DialogContent>
                    </Dialog>
                ),
            )}
        </div>
    );
}
