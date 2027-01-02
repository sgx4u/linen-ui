import type { JSX } from "react";
import { CheckIcon, SearchIcon, XIcon } from "lucide-react";

import { cn } from "linen-ui";

import { SiteText } from "@/app/_components/site/SiteText";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardDescription,
    CardFooter,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";

/** The sizes of a control, and the height of each. */
export const SIZES = [
    { size: "xs", height: "28px" },
    { size: "sm", height: "32px" },
    { size: "md", height: "40px" },
    { size: "lg", height: "48px" },
    { size: "xl", height: "56px" },
] as const;

/** Renders controls of each size in a row, to show that they line up. */
export function SizesSample(): JSX.Element {
    return (
        <ul className="mbs-3 divide-y rounded-xl border bg-background">
            {SIZES.map(({ size, height }) => (
                <li
                    key={size}
                    className="flex flex-wrap items-center gap-2 p-3"
                >
                    <span className="w-16 shrink-0 text-sm mobile:w-20">
                        <code className="font-medium">{size}</code>{" "}
                        <span className="text-muted-foreground">{height}</span>
                    </span>
                    <Input
                        size={size}
                        aria-label={`Search, size ${size}`}
                        placeholder="Search"
                        className="w-28 mobile:w-48"
                    />
                    <Toggle
                        size={size}
                        variant="outline"
                        className="hidden mobile:inline-flex"
                    >
                        Filter
                    </Toggle>
                    <Button size={size}>Find</Button>
                </li>
            ))}
        </ul>
    );
}

/** The spaces, and what each is for. */
export const SPACES = [
    {
        value: "0",
        name: "gap-0",
        use: "A title and its details, the rows of a menu",
    },
    { value: "2px", name: "gap-0.5", use: "The rows of a list on the page" },
    { value: "4px", name: "gap-1", use: "The controls of one bar" },
    {
        value: "6px",
        name: "gap-1.5",
        use: "An icon and its words, a label and its field",
    },
    {
        value: "8px",
        name: "gap-2",
        use: "Parts of one row, buttons, points of a list",
    },
    {
        value: "12px",
        name: "gap-3",
        use: "The blocks in one box or under one heading",
    },
    {
        value: "16px",
        name: "gap-4",
        use: "Equal things: cards in a grid, fields of a form",
    },
    { value: "24px", name: "gap-6", use: "Groups without a heading" },
    { value: "48px", name: "mt-12", use: "Before an h3, and 32px on a phone" },
    { value: "64px", name: "mt-16", use: "Before an h2, and 48px on a phone" },
];

/** Renders the spaces as bars of their width, with what each is for. */
export function SpacesSample(): JSX.Element {
    return (
        <ul className="mbs-3 divide-y rounded-xl border bg-background">
            {SPACES.map(({ value, name, use }) => (
                <li
                    key={name}
                    className="flex items-center gap-4 px-4 py-2 text-sm"
                >
                    <span className="flex w-16 shrink-0">
                        <span
                            className="h-5 rounded-xs bg-secondary"
                            style={{ width: value }}
                        />
                    </span>
                    <span className="w-10 shrink-0 tabular-nums">{value}</span>
                    <code className="w-16 shrink-0">{name}</code>
                    <span className="text-muted-foreground">{use}</span>
                </li>
            ))}
        </ul>
    );
}

/** Renders a card with its title right over its details. */
export function TitleSample(): JSX.Element {
    return (
        <div className="mbs-3 flex justify-center rounded-xl border bg-background-light p-6">
            <Card variant="outline" className="w-full max-w-sm">
                <CardTitle>Invite your team</CardTitle>
                <CardDescription>
                    They can read and comment on every page.
                </CardDescription>
                <CardFooter className="gap-2">
                    <Button size="sm">Invite</Button>
                    <Button size="sm" variant="outline">
                        Not now
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

const CORNERS = [
    {
        name: "6px",
        className: "rounded-md",
        use: "One thing: a button, a field, a row",
    },
    {
        name: "12px",
        className: "rounded-xl",
        use: "A box that holds other things: a card, a menu, a dialog",
    },
    {
        name: "Fully round",
        className: "rounded-full",
        use: "A dot, a switch, a badge or a picture of a person",
    },
    {
        name: "None",
        className: "rounded-none",
        use: "What touches the edge of the window, such as a Sheet",
    },
];

/** Renders a shape with each corner, and what has it. */
export function CornersSample(): JSX.Element {
    return (
        <ul className="mbs-3 grid gap-4 mobile:grid-cols-2">
            {CORNERS.map(({ name, className, use }) => (
                <li
                    key={name}
                    className="flex items-center gap-4 rounded-xl border bg-background p-6"
                >
                    <span
                        className={cn(
                            "size-16 shrink-0 border-2 border-secondary bg-secondary-accent",
                            className,
                        )}
                    />
                    <div className="min-w-0">
                        <SiteText className="text-sm font-semibold">
                            {name}{" "}
                            <code className="text-sm font-normal text-muted-foreground">
                                {className}
                            </code>
                        </SiteText>
                        <SiteText
                            as="body-small"
                            className="text-sm text-muted-foreground"
                        >
                            {use}
                        </SiteText>
                    </div>
                </li>
            ))}
        </ul>
    );
}

/** What the formula takes away from the outer corner. */
const FORMULA = ["Outer corner", "Space", "Border"];

/** Renders how the inner corner follows from the outer one. */
export function CornerFormula(): JSX.Element {
    return (
        <div className="mbs-3 rounded-xl border bg-background-light p-6">
            <SiteText className="flex flex-wrap items-center justify-center gap-2 text-center font-medium">
                <span className="rounded-md bg-secondary-accent px-3 py-1.5 text-secondary-dark">
                    Inner corner
                </span>{" "}
                ={" "}
                {FORMULA.map((name, index) => (
                    <span key={name} className="flex items-center gap-2">
                        {index > 0 && "− "}
                        <span className="rounded-md border bg-background px-3 py-1.5">
                            {name}
                        </span>{" "}
                    </span>
                ))}
            </SiteText>
        </div>
    );
}

const NESTED = [
    {
        isRight: true,
        title: "The inner corner is smaller",
        text: "12px outside, 8px inside. The space between them is even.",
        className: "rounded-lg",
    },
    {
        isRight: false,
        title: "Both corners are the same",
        text: "12px outside and inside. The space is wider at the corner.",
        className: "rounded-xl",
    },
];

/** Renders a corner inside a corner as it should be, and as it should not. */
export function NestedCornersSample(): JSX.Element {
    return (
        <ul className="mbs-3 grid gap-4 mobile:grid-cols-2">
            {NESTED.map(({ isRight, title, text, className }) => {
                const Icon = isRight ? CheckIcon : XIcon;

                return (
                    <li
                        key={title}
                        className="overflow-hidden rounded-xl border bg-background"
                    >
                        <div className="h-36 overflow-hidden ps-8 pbs-8">
                            {/* Twice its size, so the corner is easy to see. */}
                            <div className="size-full origin-top-left scale-200 rounded-tl-xl bg-secondary-light ps-1 pbs-1 rtl:origin-top-right">
                                <div
                                    className={cn(
                                        "size-full bg-secondary",
                                        className,
                                    )}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 border-t p-4">
                            <Icon
                                aria-label={isRight ? "Do" : "Do not"}
                                className={cn(
                                    "mbs-0.5 size-4",
                                    isRight
                                        ? "text-success-dark"
                                        : "text-danger-dark",
                                )}
                            />
                            <div>
                                <SiteText className="text-sm font-semibold">
                                    {title}
                                </SiteText>
                                <SiteText
                                    as="body-small"
                                    className="text-sm text-muted-foreground"
                                >
                                    {text}
                                </SiteText>
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

/** Renders a row of a list the way every menu and list draws one. */
export function RowSample(): JSX.Element {
    return (
        <div className="mbs-3 flex justify-center rounded-xl border bg-background-light p-6">
            <div className="w-full max-w-xs rounded-xl border bg-background p-1 text-sm">
                <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    Team
                </p>
                <div className="flex min-h-8 items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] bg-muted-accent px-2 py-1">
                    <SearchIcon aria-hidden="true" className="size-4" />
                    Find a person
                </div>
                <div className="flex min-h-8 items-center gap-2 px-2 py-1">
                    <Avatar size="xs">
                        <AvatarFallback>SG</AvatarFallback>
                    </Avatar>
                    Your profile
                </div>
            </div>
        </div>
    );
}
