"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    BlocksIcon,
    CheckIcon,
    DownloadIcon,
    HouseIcon,
    ImageIcon,
    LayersIcon,
    MapIcon,
    MenuIcon,
    PaletteIcon,
    SearchIcon,
    Settings2Icon,
    TagIcon,
    TerminalIcon,
    TextCursorInputIcon,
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
import { Image } from "@/components/ui/image";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const PAGES = [
    {
        icon: HouseIcon,
        name: "Get Started",
        about: "What the library is",
        href: "/docs",
    },
    {
        icon: DownloadIcon,
        name: "Installation",
        about: "Set up your project",
        href: "/docs/installation",
    },
    {
        icon: BlocksIcon,
        name: "Components",
        about: "How they are built",
        href: "/docs/components",
    },
    {
        icon: PaletteIcon,
        name: "Styling",
        about: "Colors and variables",
        href: "/docs/styling",
    },
    {
        icon: Settings2Icon,
        name: "Configuration",
        about: "Folders and aliases",
        href: "/docs/configuration",
    },
    {
        icon: TerminalIcon,
        name: "Commands",
        about: "What you can run",
        href: "/docs/commands",
    },
    {
        icon: MapIcon,
        name: "Roadmap",
        about: "What comes next",
        href: "/docs/roadmap",
    },
    {
        icon: TagIcon,
        name: "Releases",
        about: "What is new",
        href: "/docs/releases",
    },
];

const KINDS = [
    { name: "Forms", icon: TextCursorInputIcon },
    { name: "Overlays", icon: LayersIcon },
    { name: "Menus", icon: MenuIcon },
    { name: "Media", icon: ImageIcon },
];

const ELEMENTS = [
    { name: "Calendar", kind: "Forms", hasModule: true },
    { name: "Checkbox", kind: "Forms", hasModule: false },
    { name: "Input", kind: "Forms", hasModule: true },
    { name: "Select", kind: "Forms", hasModule: true },
    { name: "Dialog", kind: "Overlays", hasModule: true },
    { name: "Hover Card", kind: "Overlays", hasModule: true },
    { name: "Popover", kind: "Overlays", hasModule: true },
    { name: "Tooltip", kind: "Overlays", hasModule: true },
    { name: "Command", kind: "Menus", hasModule: true },
    { name: "Context Menu", kind: "Menus", hasModule: true },
    { name: "Dropdown Menu", kind: "Menus", hasModule: true },
    { name: "Avatar", kind: "Media", hasModule: true },
    { name: "Carousel", kind: "Media", hasModule: true },
    { name: "Gallery", kind: "Media", hasModule: true },
    { name: "Image", kind: "Media", hasModule: false },
];

/** The page of an element, from its name. */
const linkOf = (name: string): string =>
    `/docs/elements/${name.toLowerCase().replaceAll(" ", "-")}`;

const TIMES = [
    { value: "Now", detail: "When the checks pass", picture: 86 },
    { value: "Tonight", detail: "20:00, when it is quiet", picture: 136 },
    { value: "Tomorrow", detail: "9:00, with the team", picture: 144 },
];

const CHANGES = [
    { name: "Drawer opens from every side", kind: "New" },
    { name: "Calendar can start on Monday", kind: "Changed" },
    { name: "Toast keeps its place", kind: "Fixed" },
];

const triggerClasses = "bg-light text-dark hover:bg-light hover:brightness-95";

function SearchDrawer(): JSX.Element {
    const [words, setWords] = useState("");
    const has = ({ name }: { name: string }): boolean =>
        name.toLowerCase().includes(words.trim().toLowerCase());
    const pages = PAGES.filter(has).slice(0, 6);
    const elements = ELEMENTS.filter(has).slice(0, 8);

    return (
        <Drawer onOpenChange={() => setWords("")}>
            <DialogTrigger className={triggerClasses}>Top</DialogTrigger>
            <DrawerContent side="top">
                <DrawerHeader className="mx-auto w-full max-w-5xl">
                    <DialogTitle className="sr-only">
                        Search the docs
                    </DialogTitle>
                    <InputGroup>
                        <InputGroupAddon>
                            <SearchIcon aria-hidden="true" />
                        </InputGroupAddon>
                        <InputGroupInput
                            type="search"
                            aria-label="Search the docs"
                            placeholder="Search the docs"
                            value={words}
                            onChange={(event) =>
                                setWords(event.currentTarget.value)
                            }
                        />
                    </InputGroup>
                </DrawerHeader>
                <DrawerBody>
                    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 tablet:min-h-56 tablet:grid-cols-[3fr_2fr] laptop:grid-cols-[3fr_2fr_2fr]">
                        <section>
                            <h3 className="text-xs font-medium text-muted-foreground">
                                Pages
                            </h3>
                            <ul className="-mx-2 mbs-1.5 grid grid-cols-1 gap-0.5 mobile:grid-cols-2">
                                {pages.map(
                                    ({ icon: Icon, name, about, href }) => (
                                        <li key={href}>
                                            <Link
                                                href={href}
                                                className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-muted-accent"
                                            >
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius-md)/2)] bg-muted-accent">
                                                    <Icon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span className="min-w-0">
                                                    <span className="block truncate text-sm font-medium">
                                                        {name}
                                                    </span>
                                                    <span className="block truncate text-xs text-muted-foreground">
                                                        {about}
                                                    </span>
                                                </span>
                                            </Link>
                                        </li>
                                    ),
                                )}
                            </ul>
                            {pages.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    No page has that name.
                                </p>
                            )}
                        </section>
                        <section>
                            <h3 className="text-xs font-medium text-muted-foreground">
                                Elements
                            </h3>
                            <ul className="mbs-1.5 flex flex-wrap gap-2">
                                {elements.map(({ name }) => (
                                    <li key={name}>
                                        <Link
                                            href={linkOf(name)}
                                            className="block rounded-full border px-3 py-1.5 text-sm hover:bg-muted-accent"
                                        >
                                            {name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            {elements.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    No element has that name.
                                </p>
                            )}
                        </section>
                        <Link
                            href="/docs/releases"
                            className="relative overflow-hidden rounded-xl max-laptop:hidden"
                        >
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/137.webp`}
                                alt=""
                                className="absolute inset-0 size-full object-cover"
                            />
                            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pbs-12 text-light">
                                <span className="block text-sm font-semibold">
                                    What is new
                                </span>
                                <span className="block text-xs">
                                    Read the release notes
                                </span>
                            </span>
                        </Link>
                    </div>
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}

function MenuDrawer(): JSX.Element {
    return (
        <Drawer>
            <DialogTrigger className={triggerClasses}>Left</DialogTrigger>
            <DrawerContent side="left">
                <DrawerHeader>
                    <DialogTitle>linen-ui</DialogTitle>
                    <DialogDescription>Pages of the docs</DialogDescription>
                </DrawerHeader>
                <DrawerBody>
                    <nav aria-label="Docs">
                        <ul className="space-y-0.5">
                            {PAGES.map(({ icon: Icon, name, href }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                    >
                                        <Icon
                                            className="size-4 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                        {name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="relative mbs-3 overflow-hidden rounded-xl">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/19.webp`}
                            alt=""
                            className="aspect-video w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pbs-10 text-light">
                            <p className="text-sm font-semibold">
                                New to the library?
                            </p>
                            <Link
                                href="/docs/installation"
                                className="text-sm underline underline-offset-4"
                            >
                                Install it first
                            </Link>
                        </div>
                    </div>
                </DrawerBody>
                <DrawerFooter>
                    <DialogClose variant="outline">Close the menu</DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

function FilterDrawer(): JSX.Element {
    const [kinds, setKinds] = useState(["Forms", "Media"]);
    const [onlyModules, setOnlyModules] = useState(false);
    const found = ELEMENTS.filter(
        ({ kind, hasModule }) =>
            kinds.includes(kind) && (hasModule || !onlyModules),
    );

    return (
        <Drawer>
            <DialogTrigger className={triggerClasses}>Right</DialogTrigger>
            <DrawerContent side="right">
                <DrawerHeader>
                    <DialogTitle>Find a component</DialogTitle>
                    <DialogDescription>
                        Choose what it is for, then open its page.
                    </DialogDescription>
                </DrawerHeader>
                <DrawerBody>
                    <div
                        role="group"
                        aria-label="Kinds"
                        className="grid grid-cols-2 gap-4"
                    >
                        {KINDS.map(({ name, icon: Icon }) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={kinds.includes(name)}
                                className="group flex cursor-pointer flex-col gap-3 rounded-xl border p-3 text-start hover:bg-muted-accent aria-pressed:border-primary aria-pressed:bg-muted-accent"
                                onClick={() =>
                                    setKinds(
                                        kinds.includes(name)
                                            ? kinds.filter(
                                                  (kind) => kind !== name,
                                              )
                                            : [...kinds, name],
                                    )
                                }
                            >
                                <span className="flex items-center justify-between">
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                    <CheckIcon
                                        className="size-4 opacity-0 group-aria-pressed:opacity-100"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="text-sm font-medium">
                                    {name}
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="mbs-3">
                        <Switch
                            label="Only with a module"
                            checked={onlyModules}
                            onCheckedChange={setOnlyModules}
                        />
                    </div>
                    <h3 className="mbs-6 flex justify-between text-xs font-medium">
                        Matches
                        <span
                            role="status"
                            className="font-normal text-muted-foreground"
                        >
                            {found.length} of {ELEMENTS.length}
                        </span>
                    </h3>
                    {found.length === 0 && (
                        <p className="mbs-1.5 rounded-xl border border-dashed p-3 text-center text-sm text-muted-foreground">
                            Choose at least one kind.
                        </p>
                    )}
                    <ul className="-mx-2 mbs-1.5">
                        {found.map(({ name, hasModule }) => (
                            <li key={name}>
                                <Link
                                    href={linkOf(name)}
                                    className="flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                >
                                    {name}
                                    {hasModule && (
                                        <Badge
                                            size="sm"
                                            variant="muted-outline"
                                        >
                                            Module
                                        </Badge>
                                    )}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </DrawerBody>
                <DrawerFooter className="flex-row">
                    <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                            setKinds(KINDS.map(({ name }) => name));
                            setOnlyModules(false);
                        }}
                    >
                        Show all
                    </Button>
                    <DialogClose className="flex-1">Done</DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

function ReleaseDrawer(): JSX.Element {
    const [time, setTime] = useState("Tonight");

    return (
        <Drawer>
            <DialogTrigger className={triggerClasses}>Bottom</DialogTrigger>
            <DrawerContent side="bottom">
                <DrawerHeader className="mx-auto w-full max-w-5xl">
                    <DialogTitle>When should it go live?</DialogTitle>
                    <DialogDescription>
                        You can change this until the release starts.
                    </DialogDescription>
                </DrawerHeader>
                <DrawerBody>
                    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 py-1 tablet:grid-cols-[2fr_1fr]">
                        <div
                            role="group"
                            aria-label="Release time"
                            className="grid grid-cols-1 gap-4 mobile:grid-cols-3"
                        >
                            {TIMES.map(({ value, detail, picture }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={value === time}
                                    className="group relative h-24 cursor-pointer rounded-xl text-start text-light ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-primary mobile:h-52"
                                    onClick={() => setTime(value)}
                                >
                                    <Image
                                        src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                                        alt=""
                                        className="absolute inset-0 size-full rounded-xl object-cover"
                                    />
                                    <span className="absolute inset-0 flex flex-col justify-end rounded-xl bg-linear-to-t from-dark to-transparent p-3">
                                        <span className="text-sm font-semibold">
                                            {value}
                                        </span>
                                        <span className="text-xs">
                                            {detail}
                                        </span>
                                    </span>
                                    <span className="absolute inset-e-3 top-3 hidden size-6 items-center justify-center rounded-full bg-light text-dark group-aria-pressed:flex">
                                        <CheckIcon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </span>
                                </button>
                            ))}
                        </div>
                        <section className="flex flex-col">
                            <h3 className="text-xs font-medium">
                                In this release
                            </h3>
                            <ul className="mbs-1.5 mbe-3 space-y-2">
                                {CHANGES.map(({ name, kind }) => (
                                    <li
                                        key={name}
                                        className="flex items-center justify-between gap-2 text-sm"
                                    >
                                        <span className="truncate text-muted-foreground">
                                            {name}
                                        </span>
                                        <Badge
                                            size="sm"
                                            variant="muted-outline"
                                        >
                                            {kind}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-auto border-t pbs-3">
                                <Switch
                                    label="Tell the team when it is live"
                                    defaultChecked
                                />
                            </div>
                        </section>
                    </div>
                </DrawerBody>
                <DrawerFooter className="mx-auto w-full max-w-5xl mobile:flex-row mobile:justify-end">
                    <DialogClose
                        variant="outline"
                        className="max-mobile:order-last"
                    >
                        Cancel
                    </DialogClose>
                    <DialogClose
                        onClick={() => {
                            toasts.add({
                                title: `Release planned: ${time.toLowerCase()}`,
                                status: "success",
                            });
                        }}
                    >
                        Plan the release
                    </DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

export function DrawerSidesDemo(): JSX.Element {
    return (
        <div className="relative w-full max-w-lg overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/52.webp`}
                alt="A green forest in the mist"
                className="aspect-4/3 w-full object-cover mobile:aspect-video"
            />
            <div className="absolute inset-4 flex flex-col items-center justify-between">
                <SearchDrawer />
                <div className="flex w-full justify-between">
                    <MenuDrawer />
                    <FilterDrawer />
                </div>
                <ReleaseDrawer />
            </div>
        </div>
    );
}
