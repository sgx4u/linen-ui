"use client";

import { type JSX, type ReactNode, useRef, useState } from "react";
import Link from "next/link";
import {
    ArrowRightIcon,
    BlocksIcon,
    BookOpenIcon,
    BugIcon,
    CheckIcon,
    ColumnsIcon,
    CopyIcon,
    DownloadIcon,
    GitBranchIcon,
    HeartHandshakeIcon,
    LightbulbIcon,
    ListChecksIcon,
    MailIcon,
    MapIcon,
    MessageSquareIcon,
    PaletteIcon,
    RocketIcon,
    RouteIcon,
    SettingsIcon,
    SquareDashedMousePointerIcon,
    TerminalIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

const PAGES = [
    {
        name: "Get started",
        use: "What the library is",
        icon: BookOpenIcon,
        href: "/docs",
        group: "Start",
    },
    {
        name: "Installation",
        use: "Set up your project",
        icon: DownloadIcon,
        href: "/docs/installation",
        group: "Start",
    },
    {
        name: "Components",
        use: "Everything you can add",
        icon: BlocksIcon,
        href: "/docs/components",
        group: "Start",
    },
    {
        name: "Styling",
        use: "Colors, radius and fonts",
        icon: PaletteIcon,
        href: "/docs/styling",
        group: "Set up",
    },
    {
        name: "Configuration",
        use: "Folders and options",
        icon: SettingsIcon,
        href: "/docs/configuration",
        group: "Set up",
    },
    {
        name: "Commands",
        use: "Add and update files",
        icon: TerminalIcon,
        href: "/docs/commands",
        group: "Set up",
    },
    {
        name: "Releases",
        use: "What each version brings",
        icon: RocketIcon,
        href: "/docs/releases",
        group: "Project",
    },
    {
        name: "Roadmap",
        use: "What comes next",
        icon: MapIcon,
        href: "/docs/roadmap",
        group: "Project",
    },
    {
        name: "Contributing",
        use: "Help with the code",
        icon: HeartHandshakeIcon,
        href: "/docs/contributing",
        group: "Project",
    },
];

const GROUPS = ["Start", "Set up", "Project"];

const COMPONENTS = [
    { name: "Button", slug: "button" },
    { name: "Card", slug: "card" },
    { name: "Dialog", slug: "dialog" },
    { name: "Dropdown Menu", slug: "dropdown-menu" },
    { name: "Input", slug: "input" },
    { name: "Select", slug: "select" },
    { name: "Sheet", slug: "sheet" },
    { name: "Stepper", slug: "stepper" },
    { name: "Table", slug: "table" },
];

const ADDED = [
    {
        name: "Selection Area",
        use: "Pick many items by dragging over them",
        icon: SquareDashedMousePointerIcon,
        slug: "selection-area",
    },
    {
        name: "Questionnaire",
        use: "Ask one question after another",
        icon: ListChecksIcon,
        slug: "questionnaire",
    },
    {
        name: "Prompt Input",
        use: "Write to an agent, with files and tools",
        icon: MessageSquareIcon,
        slug: "prompt-input",
    },
    {
        name: "Resizable",
        use: "Split a page and drag the line between",
        icon: ColumnsIcon,
        slug: "resizable",
    },
    {
        name: "Tour",
        use: "Lead new users through a page",
        icon: RouteIcon,
        slug: "tour",
    },
];

/** The title of a Sheet, with a close button beside it. */
function Header({
    title,
    description,
}: {
    readonly title: ReactNode;
    readonly description: string;
}): JSX.Element {
    return (
        <header className="pe-10">
            <DialogClose
                variant="ghost"
                size="icon-sm"
                className="absolute inset-e-3 top-3"
            />
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
        </header>
    );
}

/** The words above a part of a Sheet. */
function PartTitle({ children }: { readonly children: string }): JSX.Element {
    return (
        <h3 className="pb-1.5 text-xs font-medium text-muted-foreground">
            {children}
        </h3>
    );
}

/** From the top: a search that has the whole width. */
function SearchSheet(): JSX.Element {
    const field = useRef<HTMLInputElement>(null);
    const [words, setWords] = useState("");
    /** Whether a name has the words that are typed. */
    const fits = ({ name }: { readonly name: string }): boolean =>
        name.toLowerCase().includes(words.trim().toLowerCase());
    const pages = PAGES.filter(fits);
    const components = COMPONENTS.filter(fits);

    return (
        <Sheet onOpenChange={() => setWords("")}>
            <DialogTrigger variant="outline">Top</DialogTrigger>
            <SheetContent side="top" size="lg" initialFocus={field}>
                <div className="mx-auto max-w-5xl space-y-6">
                    <Header
                        title="Search the docs"
                        description="Find a page or a component by its name."
                    />
                    <Input
                        ref={field}
                        type="search"
                        size="lg"
                        aria-label="Name"
                        placeholder="Try styling or dialog"
                        value={words}
                        onChange={(event) => setWords(event.target.value)}
                    />
                    <div className="grid gap-6 tablet:min-h-72 tablet:grid-cols-[2fr_1fr] laptop:grid-cols-[2fr_1fr_1fr]">
                        <section>
                            <PartTitle>Pages</PartTitle>
                            <ul className="-mx-2 grid gap-0.5 mobile:grid-cols-2">
                                {pages.map(
                                    ({ name, use, icon: Icon, href }) => (
                                        <li key={name}>
                                            <Link
                                                href={href}
                                                className="flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                            >
                                                <Icon
                                                    className="size-5 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    <span className="block font-medium">
                                                        {name}
                                                    </span>
                                                    <span className="block text-muted-foreground">
                                                        {use}
                                                    </span>
                                                </span>
                                            </Link>
                                        </li>
                                    ),
                                )}
                            </ul>
                            {pages.length === 0 && (
                                <p className="text-sm">No page found</p>
                            )}
                        </section>
                        <section>
                            <PartTitle>Components</PartTitle>
                            <ul className="-mx-2 grid grid-cols-2 gap-0.5 tablet:grid-cols-1">
                                {components.map(({ name, slug }) => (
                                    <li key={slug}>
                                        <Link
                                            href={`/docs/elements/${slug}`}
                                            className="block rounded-md px-2 py-1.5 text-sm hover:bg-muted-accent"
                                        >
                                            {name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            {components.length === 0 && (
                                <p className="text-sm">No component found</p>
                            )}
                        </section>
                        <Link
                            href="/docs/styling"
                            className="group relative hidden overflow-hidden rounded-xl laptop:block"
                        >
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/79.webp`}
                                alt="Drawn planets"
                                className="absolute inset-0 size-full object-cover"
                            />
                            <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-md bg-light px-3 py-2 text-sm font-medium text-dark">
                                Make a theme
                                <ArrowRightIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                        </Link>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

/** From the right: details beside the page. */
function NewsSheet(): JSX.Element {
    return (
        <Sheet>
            <DialogTrigger variant="outline">Right</DialogTrigger>
            <SheetContent
                side="right"
                padding="none"
                className="flex-col open:flex"
            >
                <div className="relative border-b p-6">
                    <Header
                        title={
                            <span className="flex items-center gap-2">
                                What is new
                                <Badge size="sm" variant="secondary-light">
                                    v1.0.0
                                </Badge>
                            </span>
                        }
                        description="A look at this version."
                    />
                </div>
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/87.webp`}
                        alt="Marble in soft colors"
                        className="h-44 w-full rounded-xl object-cover"
                    />
                    <p className="text-sm">
                        This version adds components for larger apps: areas you
                        can select and resize, and parts to talk with an agent.
                        Each one works with the keyboard and in dark mode.
                    </p>
                    <section>
                        <PartTitle>Five to try first</PartTitle>
                        <ul className="divide-y divide-border border-y">
                            {ADDED.map(({ name, use, icon: Icon, slug }) => (
                                <li key={slug}>
                                    <Link
                                        href={`/docs/elements/${slug}`}
                                        className="group flex items-center gap-2 py-3 text-sm"
                                    >
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent group-hover:bg-muted-light">
                                            <Icon
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span>
                                            <span className="block font-medium">
                                                {name}
                                            </span>
                                            <span className="block text-muted-foreground">
                                                {use}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <footer className="grid grid-cols-2 gap-2 border-t p-6">
                    <DialogClose variant="outline">Later</DialogClose>
                    <Button asChild>
                        <Link href="/docs/releases">All releases</Link>
                    </Button>
                </footer>
            </SheetContent>
        </Sheet>
    );
}

/** From the bottom: a few actions near the thumb. */
function ShareSheet(): JSX.Element {
    const [copied, setCopied] = useState(false);
    const [note, setNote] = useState("Look at this component.");
    const address = "linen-ui.com/docs/elements/sheet";
    const actions = [
        {
            name: "Email",
            icon: MailIcon,
            href: `mailto:?subject=Sheet&body=${encodeURIComponent(`${note} https://${address}`)}`,
        },
        { name: "GitHub", icon: GitBranchIcon, href: URLS.LINEN_UI_GITHUB },
        {
            name: "Report",
            icon: BugIcon,
            href: URLS.PACKAGE_URLS.GITHUB_ISSUES_BUG_REPORT,
        },
        {
            name: "Idea",
            icon: LightbulbIcon,
            href: URLS.PACKAGE_URLS.GITHUB_ISSUES_FEATURE_REQUEST,
        },
    ];

    return (
        <Sheet onOpenChange={() => setCopied(false)}>
            <DialogTrigger variant="outline">Bottom</DialogTrigger>
            <SheetContent side="bottom" size="lg">
                <div className="mx-auto max-w-4xl space-y-6">
                    <Header
                        title="Share this page"
                        description="Send it to your team, or tell us what you think."
                    />
                    <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
                        <article className="flex overflow-hidden rounded-xl border tablet:block">
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/37.webp`}
                                alt="A dark red rose with small buds"
                                className="w-28 shrink-0 object-cover tablet:h-40 tablet:w-full"
                            />
                            <div className="p-3">
                                <p className="text-sm font-semibold">Sheet</p>
                                <p className="text-sm text-muted-foreground">
                                    A panel that slides in from an edge of the
                                    window, for more without leaving the page.
                                </p>
                            </div>
                        </article>
                        <div className="space-y-3">
                            <Textarea
                                label="Your note"
                                rows={2}
                                value={note}
                                onChange={(event) =>
                                    setNote(event.target.value)
                                }
                            />
                            <div className="flex items-center gap-2 rounded-xl border p-3">
                                <span className="min-w-0 flex-1 truncate text-sm">
                                    {address}
                                </span>
                                <Button
                                    size="sm"
                                    onClick={async () => {
                                        await navigator.clipboard.writeText(
                                            `https://${address}`,
                                        );
                                        setCopied(true);
                                    }}
                                >
                                    {copied ? (
                                        <CheckIcon aria-hidden="true" />
                                    ) : (
                                        <CopyIcon aria-hidden="true" />
                                    )}
                                    {copied ? "Copied" : "Copy"}
                                </Button>
                            </div>
                            <ul className="grid grid-cols-4 text-center text-sm">
                                {actions.map(({ name, icon: Icon, href }) => (
                                    <li key={name}>
                                        <a
                                            href={href}
                                            className="group flex flex-col items-center gap-1.5 rounded-xl"
                                        >
                                            <span className="flex size-12 items-center justify-center rounded-full bg-muted-accent group-hover:bg-muted-light">
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            {name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

/** From the left: the menu of a site. */
function MenuSheet(): JSX.Element {
    return (
        <Sheet>
            <DialogTrigger variant="outline">Left</DialogTrigger>
            <SheetContent
                side="left"
                size="sm"
                padding="none"
                className="flex-col open:flex"
            >
                <div className="relative border-b p-6">
                    <Header
                        title="Linen UI"
                        description="Where do you want to go?"
                    />
                </div>
                <nav
                    aria-label="Docs pages"
                    className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6"
                >
                    {GROUPS.map((group) => (
                        <section key={group} aria-label={group}>
                            <PartTitle>{group}</PartTitle>
                            <ul className="-mx-2 space-y-0.5">
                                {PAGES.filter(
                                    (page) => page.group === group,
                                ).map(({ name, icon: Icon, href }) => (
                                    <li key={name}>
                                        <Link
                                            href={href}
                                            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted-accent"
                                        >
                                            <Icon
                                                className="size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            {name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                    <Link
                        href="/docs#ai-agents"
                        className="relative block h-32 overflow-hidden rounded-xl"
                    >
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/145.webp`}
                            alt="Pink and white petals on a branch"
                            className="absolute inset-0 size-full object-cover"
                        />
                        <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-md bg-light px-3 py-2 text-sm font-medium text-dark">
                            Use it with an agent
                            <ArrowRightIcon
                                className="size-4"
                                aria-hidden="true"
                            />
                        </span>
                    </Link>
                </nav>
                <footer className="border-t p-6">
                    <Button asChild variant="outline" className="w-full">
                        <a href={URLS.LINEN_UI_GITHUB}>
                            <GitBranchIcon aria-hidden="true" />
                            See the code
                        </a>
                    </Button>
                </footer>
            </SheetContent>
        </Sheet>
    );
}

export function SheetSidesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-2 mobile:grid-cols-4">
            <SearchSheet />
            <NewsSheet />
            <ShareSheet />
            <MenuSheet />
        </div>
    );
}
