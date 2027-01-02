import type { JSX, ReactNode } from "react";
import Link from "next/link";
import {
    AccessibilityIcon,
    AppWindowIcon,
    ArrowRightIcon,
    BellIcon,
    BotIcon,
    CalendarDaysIcon,
    ChartColumnIcon,
    CheckIcon,
    CircleCheckIcon,
    CircleHelpIcon,
    FileCode2Icon,
    FolderTreeIcon,
    KanbanIcon,
    LanguagesIcon,
    LifeBuoyIcon,
    ListChecksIcon,
    type LucideIcon,
    MessagesSquareIcon,
    MousePointerClickIcon,
    PaletteIcon,
    PanelBottomIcon,
    PanelRightIcon,
    RocketIcon,
    SlidersHorizontalIcon,
    SparklesIcon,
    Table2Icon,
    TextCursorInputIcon,
    ToggleRightIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkline } from "@/components/ui/chart";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuCardMedia,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuFooter,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuPreview,
    NavigationMenuPreviews,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

type PageType = {
    readonly title: string;
    readonly href: string;
    readonly icon: LucideIcon;
};

/** The groups of the first panel. Each has a picture and a small scene. */
const groups: readonly {
    readonly value: string;
    readonly title: string;
    readonly color: string;
    readonly image: number;
    readonly pages: readonly PageType[];
}[] = [
    {
        value: "forms",
        title: "Forms",
        color: "text-tone-2-dark",
        image: 87,
        pages: [
            {
                title: "Input",
                href: "/docs/elements/input",
                icon: TextCursorInputIcon,
            },
            {
                title: "Switch",
                href: "/docs/elements/switch",
                icon: ToggleRightIcon,
            },
            {
                title: "Slider",
                href: "/docs/elements/slider",
                icon: SlidersHorizontalIcon,
            },
            {
                title: "Calendar",
                href: "/docs/elements/calendar",
                icon: CalendarDaysIcon,
            },
        ],
    },
    {
        value: "overlays",
        title: "Overlays",
        color: "text-tone-10-dark",
        image: 22,
        pages: [
            {
                title: "Dialog",
                href: "/docs/elements/dialog",
                icon: AppWindowIcon,
            },
            {
                title: "Drawer",
                href: "/docs/elements/drawer",
                icon: PanelBottomIcon,
            },
            {
                title: "Sheet",
                href: "/docs/elements/sheet",
                icon: PanelRightIcon,
            },
            { title: "Toast", href: "/docs/elements/toast", icon: BellIcon },
        ],
    },
    {
        value: "data",
        title: "Data",
        color: "text-tone-4-dark",
        image: 88,
        pages: [
            {
                title: "Chart",
                href: "/docs/elements/chart",
                icon: ChartColumnIcon,
            },
            {
                title: "Data Table",
                href: "/docs/elements/data-table",
                icon: Table2Icon,
            },
            {
                title: "Kanban",
                href: "/docs/elements/kanban",
                icon: KanbanIcon,
            },
            {
                title: "File Tree",
                href: "/docs/elements/file-tree",
                icon: FolderTreeIcon,
            },
        ],
    },
    {
        value: "ai",
        title: "AI",
        color: "text-tone-7-dark",
        image: 107,
        pages: [
            { title: "Agent", href: "/docs/elements/agent", icon: BotIcon },
            {
                title: "Chat",
                href: "/docs/elements/chat",
                icon: MessagesSquareIcon,
            },
            {
                title: "Questionnaire",
                href: "/docs/elements/questionnaire",
                icon: ListChecksIcon,
            },
            {
                title: "Code Block",
                href: "/docs/elements/code-block",
                icon: FileCode2Icon,
            },
        ],
    },
];

const tones = [
    ["bg-tone-8-light", "bg-tone-8", "bg-tone-8-dark"],
    ["bg-tone-7-light", "bg-tone-7", "bg-tone-7-dark"],
    ["bg-tone-6-light", "bg-tone-6", "bg-tone-6-dark"],
    ["bg-tone-5-light", "bg-tone-5", "bg-tone-5-dark"],
    ["bg-tone-4-light", "bg-tone-4", "bg-tone-4-dark"],
    ["bg-tone-1-light", "bg-tone-1", "bg-tone-1-dark"],
    ["bg-tone-2-light", "bg-tone-2", "bg-tone-2-dark"],
    ["bg-tone-10-light", "bg-tone-10", "bg-tone-10-dark"],
];

const steps = [
    {
        value: "install",
        title: "Set up your app",
        text: "One command brings the theme",
        href: "/docs/installation",
    },
    {
        value: "add",
        title: "Add what you need",
        text: "The code is yours to change",
        href: "/docs/commands",
    },
    {
        value: "style",
        title: "Make it look like you",
        text: "Change a variable, not every file",
        href: "/docs/styling",
    },
    {
        value: "agent",
        title: "Let an agent build",
        text: "It uses the same components",
        href: "/docs/ai-tools",
    },
];

const guides: readonly PageType[] = [
    {
        title: "Which component",
        href: "/docs/which-component",
        icon: MousePointerClickIcon,
    },
    { title: "Forms", href: "/docs/forms", icon: TextCursorInputIcon },
    {
        title: "Accessibility",
        href: "/docs/accessibility",
        icon: AccessibilityIcon,
    },
    {
        title: "Agent pages",
        href: "/docs/agent-pages",
        icon: BotIcon,
    },
    {
        title: "Right to left",
        href: "/docs/right-to-left",
        icon: LanguagesIcon,
    },
    { title: "Questions", href: "/docs/faq", icon: CircleHelpIcon },
];

/** A link of one line, with an icon that only a wide page has room for. */
function PageLink({
    title,
    href,
    icon: Icon,
    color,
    preview,
}: PageType & {
    readonly color?: string;
    readonly preview?: string;
}): JSX.Element {
    return (
        <NavigationMenuLink href={href} preview={preview}>
            <NavigationMenuTitle>
                <Icon
                    className={cn("hidden size-4 tablet:block", color)}
                    aria-hidden="true"
                />
                {title}
            </NavigationMenuTitle>
        </NavigationMenuLink>
    );
}

function FooterLink({
    href,
    icon: Icon,
    children,
}: {
    readonly href: string;
    readonly icon: LucideIcon;
    readonly children: ReactNode;
}): JSX.Element {
    return (
        <NavigationMenuLink
            href={href}
            className="flex items-center gap-1.5 font-medium"
        >
            <Icon className="size-4" aria-hidden="true" />
            {children}
        </NavigationMenuLink>
    );
}

/** What stands on the picture of a group, made with its own components. */
const scenes: Record<string, ReactNode> = {
    forms: (
        <div className="w-full max-w-64 space-y-3 rounded-xl border bg-card p-4 shadow-lg">
            <p className="font-semibold">Invite a writer</p>
            <Input label="Name" defaultValue="Docs Writer" size="sm" />
            <Switch label="Can publish" defaultChecked size="sm" />
            <Button size="sm" className="w-full">
                Send the invite
            </Button>
        </div>
    ),
    overlays: (
        <div className="w-full max-w-64 space-y-3">
            <div className="space-y-3 rounded-xl border bg-card p-4 shadow-lg">
                <div>
                    <p className="font-semibold">Publish this page?</p>
                    <p className="text-sm text-muted-foreground">
                        Your readers see it at once.
                    </p>
                </div>
                <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline">
                        Not yet
                    </Button>
                    <Button size="sm">Publish</Button>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-card p-3 text-sm shadow-lg">
                <CircleCheckIcon className="size-4 text-success-dark" />
                Your draft is saved
            </div>
        </div>
    ),
    data: (
        <div className="w-full max-w-64 space-y-3 rounded-xl border bg-card p-4 shadow-lg">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs text-muted-foreground">Page views</p>
                    <p className="text-2xl font-semibold">8,204</p>
                </div>
                <Badge variant="success-light">+12%</Badge>
            </div>
            <Sparkline
                label="Page views"
                kind="area"
                showLast
                values={[12, 18, 15, 26, 22, 34, 30, 45, 41, 58]}
                className="h-16 w-full"
            />
            <Progress label="Reading goal" size="sm" value={68} />
        </div>
    ),
    ai: (
        <div className="w-full max-w-64 space-y-3 text-sm">
            <p className="ms-auto w-fit rounded-xl rounded-ee-sm bg-primary px-3 py-2 text-primary-foreground shadow-lg">
                Make a page for my team
            </p>
            <div className="space-y-2 rounded-xl rounded-ss-sm border bg-card p-3 shadow-lg">
                <p className="font-semibold">Which look do you like?</p>
                {["Calm and light", "Bold and dark"].map((look, index) => (
                    <p
                        key={look}
                        className={cn(
                            "flex items-center justify-between rounded-md border px-3 py-2",
                            index === 0 && "border-primary bg-muted-accent",
                        )}
                    >
                        {look}
                        {index === 0 && <CheckIcon className="size-4" />}
                    </p>
                ))}
            </div>
        </div>
    ),
};

/** The panel of components: pointing at a group shows its scene. */
function ComponentsPanel(): JSX.Element {
    return (
        <>
            <NavigationMenuColumns className="tablet:grid-flow-row tablet:grid-cols-[1fr_1.2fr]">
                <div className="grid grid-cols-2 content-between gap-3">
                    {groups.map(({ value, title, color, pages }) => (
                        <NavigationMenuGroup key={value} title={title}>
                            {pages.map((page) => (
                                <PageLink
                                    key={page.title}
                                    {...page}
                                    color={color}
                                    preview={value}
                                />
                            ))}
                        </NavigationMenuGroup>
                    ))}
                </div>
                <NavigationMenuPreviews defaultValue="forms" aria-hidden="true">
                    {groups.map(({ value, image }) => (
                        <NavigationMenuPreview
                            key={value}
                            value={value}
                            className="relative"
                        >
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${String(image)}.webp`}
                                alt=""
                                className="absolute inset-0 size-full"
                            />
                            <div
                                inert
                                className="relative flex h-full items-center justify-center p-4"
                            >
                                {scenes[value]}
                            </div>
                        </NavigationMenuPreview>
                    ))}
                </NavigationMenuPreviews>
            </NavigationMenuColumns>
            <NavigationMenuFooter>
                <FooterLink href="/docs/components" icon={ArrowRightIcon}>
                    See all the components
                </FooterLink>
                <span className="hidden items-center gap-2 pe-2 text-xs text-muted-foreground tablet:flex">
                    Or search for one
                    <KeyboardShortcut keys="mod+k" size="sm" />
                </span>
            </NavigationMenuFooter>
        </>
    );
}

/** One small window, in the colors of light mode or of dark mode. */
function ModeWindow({ isDark = false }: { readonly isDark?: boolean }) {
    return (
        <span
            className={cn(
                "absolute inset-0 flex flex-col items-center justify-center gap-3",
                isDark
                    ? "bg-dark text-light [clip-path:polygon(62%_0,100%_0,100%_100%,38%_100%)]"
                    : "bg-light text-dark",
            )}
        >
            <span className="flex w-48 flex-col items-center gap-3 rounded-xl border border-current p-4">
                <RocketIcon className="size-6" />
                <span className="text-lg leading-6 font-semibold">
                    Ready to launch
                </span>
                <span
                    className={cn(
                        "w-full rounded-md py-2 text-center text-xs font-semibold",
                        isDark ? "bg-light text-dark" : "bg-dark text-light",
                    )}
                >
                    Open the page
                </span>
            </span>
        </span>
    );
}

/** A card of the second panel: something to see, a title and its details. */
function LookCard({
    title,
    text,
    href,
    children,
}: {
    readonly title: string;
    readonly text: string;
    readonly href: string;
    readonly children: ReactNode;
}): JSX.Element {
    return (
        <NavigationMenuCard href={href}>
            <NavigationMenuCardMedia
                className="flex min-h-24 items-center justify-center bg-muted-accent p-3"
                aria-hidden="true"
            >
                {children}
            </NavigationMenuCardMedia>
            <NavigationMenuTitle>{title}</NavigationMenuTitle>
            <NavigationMenuDescription className="hidden tablet:block">
                {text}
            </NavigationMenuDescription>
        </NavigationMenuCard>
    );
}

/** The panel of looks: one window in both modes, and what a theme is made of. */
function ThemePanel(): JSX.Element {
    return (
        <>
            <NavigationMenuColumns className="grid-cols-2 gap-3 tablet:grid-flow-row tablet:grid-cols-[1.4fr_1fr_1fr]">
                <NavigationMenuCard
                    href="/docs/dark-mode"
                    className="col-span-2 tablet:col-span-1 tablet:row-span-2"
                >
                    <NavigationMenuCardMedia
                        className="min-h-48"
                        aria-hidden="true"
                    >
                        <ModeWindow />
                        <ModeWindow isDark />
                    </NavigationMenuCardMedia>
                    <NavigationMenuTitle>Light and dark</NavigationMenuTitle>
                    <NavigationMenuDescription>
                        Write a page once. It looks right in both.
                    </NavigationMenuDescription>
                </NavigationMenuCard>
                <LookCard
                    title="Colors"
                    text="Ten tones, each with its shades"
                    href="/docs/colors"
                >
                    <span className="grid w-full grid-cols-8 gap-1">
                        {tones.map((shades) => (
                            <span key={shades[0]} className="space-y-1">
                                {shades.map((shade) => (
                                    <span
                                        key={shade}
                                        className={cn(
                                            "block h-5 rounded-sm",
                                            shade,
                                        )}
                                    />
                                ))}
                            </span>
                        ))}
                    </span>
                </LookCard>
                <LookCard
                    title="Letters"
                    text="Every size has one job"
                    href="/docs/design-guide"
                >
                    <span className="flex items-baseline gap-3">
                        <span className="font-serif text-4xl font-bold">
                            Aa
                        </span>
                        <span className="text-2xl font-semibold">Aa</span>
                        <span className="font-mono text-sm">Aa</span>
                    </span>
                </LookCard>
                <LookCard
                    title="Styling"
                    text="Corners, borders and space"
                    href="/docs/styling"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/84.webp`}
                        alt=""
                        className="absolute inset-0 size-full"
                    />
                </LookCard>
                <LookCard
                    title="Theme builder"
                    text="Move, look, copy the result"
                    href="/docs/theme"
                >
                    <span className="flex flex-col gap-3">
                        {[
                            { color: "bg-tone-10", at: "ms-4" },
                            { color: "bg-tone-4", at: "ms-16" },
                            { color: "bg-tone-7", at: "ms-8" },
                        ].map(({ color, at }) => (
                            <span
                                key={color}
                                className="flex h-1.5 w-28 items-center rounded-full bg-muted"
                            >
                                <span
                                    className={cn(
                                        "size-4 rounded-full border-2 border-background shadow-sm",
                                        color,
                                        at,
                                    )}
                                />
                            </span>
                        ))}
                    </span>
                </LookCard>
            </NavigationMenuColumns>
            <NavigationMenuFooter>
                <FooterLink href="/docs/theme" icon={PaletteIcon}>
                    Start a theme of your own
                </FooterLink>
                <FooterLink href="/docs/motion" icon={SparklesIcon}>
                    Motion and effects
                </FooterLink>
            </NavigationMenuFooter>
        </>
    );
}

/** What each step gives, in the middle of the third panel. */
const results: Record<string, ReactNode> = {
    install: (
        <>
            <code className="block font-mono text-xs">
                <span className="text-success-dark">$</span> pnpm dlx
                linen-ui@latest init
            </code>
            {["The theme is in globals.css", "Ready for your first one"].map(
                (line) => (
                    <p key={line} className="flex items-center gap-1.5 text-sm">
                        <CheckIcon className="size-4 text-success-dark" />
                        {line}
                    </p>
                ),
            )}
        </>
    ),
    add: (
        <>
            <code className="block font-mono text-xs">
                <span className="text-success-dark">$</span> pnpm dlx
                linen-ui@latest add badge
            </code>
            {["ui/badge/badge.tsx", "ui/badge/index.ts"].map((file) => (
                <p
                    key={file}
                    className="flex items-center justify-between rounded-md bg-muted-accent px-3 py-2 font-mono text-xs"
                >
                    {file}
                    <Badge variant="success-light" size="xs">
                        Added
                    </Badge>
                </p>
            ))}
        </>
    ),
    style: (
        <>
            <code className="block font-mono text-xs">
                --radius: <span className="text-tone-10-dark">1rem</span>;
            </code>
            <div className="flex items-center gap-3">
                <span className="flex h-10 flex-1 items-center justify-center rounded-sm border text-xs">
                    Before
                </span>
                <ArrowRightIcon className="size-4 text-muted-foreground rtl:rotate-180" />
                <span className="flex h-10 flex-1 items-center justify-center rounded-2xl bg-primary text-xs font-semibold text-primary-foreground">
                    After
                </span>
            </div>
        </>
    ),
    agent: (
        <>
            <p className="ms-auto w-fit rounded-xl rounded-ee-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
                Add a settings page
            </p>
            {["Found a form and a switch", "Built the page with them"].map(
                (line) => (
                    <p key={line} className="flex items-center gap-1.5 text-sm">
                        <SparklesIcon className="size-4 text-tone-7-dark" />
                        {line}
                    </p>
                ),
            )}
        </>
    ),
};

/** The panel of the way in: the steps, what each one gives, and the guides. */
function StartPanel(): JSX.Element {
    return (
        <>
            <NavigationMenuColumns className="tablet:grid-flow-row tablet:grid-cols-[1.1fr_1.3fr] laptop:grid-cols-[1.1fr_1.3fr_0.8fr]">
                <NavigationMenuGroup title="From nothing to your first page">
                    {steps.map(({ value, title, text, href }, index) => (
                        <NavigationMenuLink
                            key={value}
                            href={href}
                            preview={value}
                        >
                            <NavigationMenuIcon className="rounded-full font-semibold">
                                {index + 1}
                            </NavigationMenuIcon>
                            <NavigationMenuTitle>{title}</NavigationMenuTitle>
                            <NavigationMenuDescription>
                                {text}
                            </NavigationMenuDescription>
                        </NavigationMenuLink>
                    ))}
                </NavigationMenuGroup>
                <NavigationMenuPreviews
                    defaultValue="install"
                    aria-hidden="true"
                >
                    {steps.map(({ value }) => (
                        <NavigationMenuPreview
                            key={value}
                            value={value}
                            className="flex items-center p-4"
                        >
                            <div className="w-full overflow-hidden rounded-xl border bg-card shadow-lg">
                                <div className="flex gap-1.5 border-b p-3">
                                    <span className="size-2 rounded-full bg-tone-8" />
                                    <span className="size-2 rounded-full bg-tone-6" />
                                    <span className="size-2 rounded-full bg-tone-4" />
                                </div>
                                <div className="flex min-h-32 flex-col justify-center gap-2 p-3">
                                    {results[value]}
                                </div>
                            </div>
                        </NavigationMenuPreview>
                    ))}
                </NavigationMenuPreviews>
                <NavigationMenuGroup
                    title="Guides"
                    className="hidden laptop:block"
                >
                    {guides.map((page) => (
                        <PageLink
                            key={page.title}
                            {...page}
                            color="text-muted-foreground"
                        />
                    ))}
                </NavigationMenuGroup>
            </NavigationMenuColumns>
            <NavigationMenuFooter>
                <FooterLink
                    href={URLS.PACKAGE_URLS.GITHUB_ISSUES_CHOOSE}
                    icon={LifeBuoyIcon}
                >
                    Stuck? Ask us
                </FooterLink>
                <FooterLink href="/docs/roadmap" icon={RocketIcon}>
                    What comes next
                </FooterLink>
            </NavigationMenuFooter>
        </>
    );
}

export function NavigationMenuDefaultDemo(): JSX.Element {
    return (
        <div className="flex w-full flex-col gap-3">
            <NavigationMenu className="flex w-full items-center gap-2">
                <Image
                    src={IMAGES.LOGO}
                    alt="Linen UI"
                    className="hidden size-9 rounded-md bg-dark object-contain p-0.5 mobile:block"
                />
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>
                            Components
                        </NavigationMenuTrigger>
                        <NavigationMenuContent width="menu">
                            <ComponentsPanel />
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Theme</NavigationMenuTrigger>
                        <NavigationMenuContent width="menu">
                            <ThemePanel />
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Start</NavigationMenuTrigger>
                        <NavigationMenuContent width="menu">
                            <StartPanel />
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem className="hidden tablet:block">
                        <NavigationMenuLink href="/docs/releases">
                            Releases
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                </NavigationMenuList>
                <Button
                    asChild
                    size="sm"
                    className="ms-auto hidden tablet:inline-flex"
                >
                    <Link href="/docs/installation">Get started</Link>
                </Button>
            </NavigationMenu>
            <div className="relative flex h-104 flex-col justify-end overflow-hidden rounded-xl">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/66.webp`}
                    alt="Mountain tops above the clouds at sunrise"
                    className="absolute inset-0 size-full"
                    loading="eager"
                />
                <span className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-overlay to-transparent" />
                <div className="relative p-6 text-light">
                    <p className="text-4xl font-bold text-balance">
                        Build the page you see in your head
                    </p>
                    <p className="mt-2">
                        Start with parts that already look good together.
                    </p>
                </div>
            </div>
        </div>
    );
}
