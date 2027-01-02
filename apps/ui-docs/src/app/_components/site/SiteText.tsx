import type { ComponentProps, JSX } from "react";

import { cn } from "linen-ui";

import { Text } from "@/components/ui/text";

/**
 * A text right after a heading of a section touches it, and a list is 8px away.
 * What starts after that text, of one or two paragraphs, is 16px under it.
 */
const CLOSE_WORDS = "[&+[data-slot=list]]:mbs-2 [&+p]:mbs-0 [&+p+:not(p,a)]:mbs-4 [&+p+p+:not(p,a)]:mbs-4";

/** What a text of the website is: its element, its look and what it takes from around it. */
const roles = {
    display: ["h1", "display", ""],
    heading: ["h1", "heading", ""],
    title: ["h2", "title", CLOSE_WORDS],
    subtitle: ["h3", "subheading", CLOSE_WORDS],
    body: ["p", "body", ""],
    "body-small": ["p", "small", "text-inherit"],
    tag: ["p", "tag", ""],
    span: ["span", "body", "text-[length:inherit]"],
} as const;

type SiteTextPropsType = Omit<ComponentProps<typeof Text>, "as" | "variant"> & {
    /** What the text is on the page. */
    as?: keyof typeof roles;
    /** The HTML element, where the outline of the page needs another one. */
    element?: ComponentProps<typeof Text>["as"];
};

/** Renders a text in one of the sizes the pages of the website use. */
export function SiteText({
    as = "body",
    element,
    className,
    ...props
}: SiteTextPropsType): JSX.Element {
    const [ownElement, variant, sizes] = roles[as];

    return (
        <Text
            {...props}
            as={element ?? ownElement}
            variant={variant}
            className={cn(sizes, className)}
        />
    );
}
