import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { loadCode } from "@/app/docs/_utils/load-code.util";

import { PageHeader } from "../_components/PageHeader";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { FramedTable } from "../_components/FramedTable";
import { BrowserOnly } from "../_components/BrowserOnly";
import { Example } from "../elements/[name]/_components/Example";
import { Demo } from "../elements/_data/Demo";
import { SectionPattern } from "../_components/PagePattern";

/** The classes that follow the direction, beside the ones that do not. */
const CLASSES = [
    { fixed: "ml-4, mr-4", follows: "ms-4, me-4" },
    { fixed: "pl-4, pr-4", follows: "ps-4, pe-4" },
    { fixed: "left-0, right-0", follows: "inset-s-0, inset-e-0" },
    { fixed: "text-left, text-right", follows: "text-start, text-end" },
    { fixed: "border-l, border-r", follows: "border-s, border-e" },
    {
        fixed: "rounded-l-lg, rounded-r-lg",
        follows: "rounded-s-lg, rounded-e-lg",
    },
];

export const metadata = createMetadata(
    "Right to Left",
    "Use the components in Arabic, Hebrew, Persian and other languages that read from right to left.",
);

/** Renders the page about languages that read from right to left. */
export default function RightToLeftPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{
                    path: "/docs/right-to-left",
                    title: 'guide "Right to Left"',
                }}
            >
                <SiteText
                    id="right-to-left"
                    as="heading"
                    data-quick-link="true"
                >
                    Right to Left
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Every component works in both directions. Tell the page how
                    it reads, and margins, menus, arrows and keys turn around.
                </SiteText>
            </PageHeader>
            <CodeBlock
                code={`<html lang="ar" dir="rtl">`}
                language="html"
                controls="copy"
                className="mbs-3"
            />

            <div
                id="one-part"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="One part of a page"
                    level={2}
                    code={loadCode("src/app/docs/elements/_data/direction-provider/DirectionProviderDefaultDemo.tsx")}
                >
                    <Demo
                        element="direction-provider"
                        file="DirectionProviderDefaultDemo.tsx"
                    />
                </Example>
            </div>
            <SiteText className="mbs-3 text-muted-foreground">
                The{" "}
                <SiteLink href="/docs/elements/direction-provider">
                    Direction Provider
                </SiteLink>{" "}
                gives everything in it one direction. Menus and dialogs opened
                from there take it along.
            </SiteText>

            <SiteText
                id="your-own-classes"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Your own classes
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Write start and end in place of left and right, and one class
                works in both directions.
            </SiteText>
            <FramedTable className="mbs-3">
                <TableHeader>
                    <TableRow>
                        <TableHead>In place of</TableHead>
                        <TableHead>Write</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {CLASSES.map(({ fixed, follows }) => (
                        <TableRow key={fixed}>
                            <TableCell>{fixed}</TableCell>
                            <TableCell>{follows}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </FramedTable>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Turn an icon that points forward or back with
                    &quot;rtl:-scale-x-100&quot;. Leave one that means the same
                    both ways, such as a check mark or a clock.
                </ListItem>
                <ListItem>
                    Use the &quot;rtl:&quot; and &quot;ltr:&quot; variants for
                    anything else that differs. They come with the theme.
                </ListItem>
                <ListItem>
                    Put dir=&quot;ltr&quot; around code, phone numbers and
                    addresses of websites, which read from left to right in
                    every language.
                </ListItem>
            </List>

            <SectionPattern place={1} />
            <div
                id="dates"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="Dates and numbers"
                    level={2}
                    code={loadCode("src/app/docs/elements/_data/calendar/CalendarSystemsDemo.tsx")}
                >
                    <BrowserOnly>
                        <Demo
                            element="calendar"
                            file="CalendarSystemsDemo.tsx"
                        />
                    </BrowserOnly>
                </Example>
            </div>
            <SiteText className="mbs-3 text-muted-foreground">
                The <SiteLink href="/docs/elements/calendar">Calendar</SiteLink>{" "}
                and the date pickers take a &quot;locale&quot;, which sets the
                names and the digits, and a &quot;weekStart&quot;, which is the
                first day of the week. With &quot;calendar&quot; they show the
                Persian or the Hijri year.
            </SiteText>
        </div>
    );
}
