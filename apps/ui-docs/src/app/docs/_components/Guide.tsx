import {
    Children,
    Fragment,
    isValidElement,
    type JSX,
    type ReactNode,
} from "react";

import { getPagePatterns, getSectionPlace } from "../_data/page-patterns.data";

import { SiteText } from "@/app/_components/site/SiteText";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { FramedTable } from "./FramedTable";
import { PageHeader } from "./PageHeader";
import { SectionPattern } from "./PagePattern";

/**
 * Renders a guide: its title, what it is about, and its sections. Every third
 * section has a pattern by its title.
 */
export function Guide({
    name,
    title,
    intro,
    children,
}: {
    /** The end of its address. */
    name: string;
    title: string;
    intro: ReactNode;
    children: ReactNode;
}): JSX.Element {
    const path = `/docs/${name}`;
    const { firstSection } = getPagePatterns(path);
    const parts = Children.toArray(children);
    const sections = parts.filter(
        (part) =>
            isValidElement(part) &&
            (part.type === GuideSection || part.type === "section"),
    );

    return (
        <div>
            <PageHeader page={{ path, title: `guide "${title}"` }}>
                <SiteText id={name} as="heading" data-quick-link="true">
                    {title}
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    {intro}
                </SiteText>
            </PageHeader>
            {parts.map((part, index) => {
                const place = getSectionPlace(
                    sections.indexOf(part),
                    firstSection,
                );

                return (
                    <Fragment key={index}>
                        {place !== undefined && (
                            <SectionPattern place={place} />
                        )}
                        {part}
                    </Fragment>
                );
            })}
        </div>
    );
}

/** Renders a section of a guide, which the links beside the page go to. */
export function GuideSection({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}): JSX.Element {
    return (
        <section>
            <SiteText
                id={id}
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                {title}
            </SiteText>
            {children}
        </section>
    );
}

/** Renders a paragraph of a guide. */
export function GuideText({ children }: { children: ReactNode }): JSX.Element {
    return (
        <SiteText className="mbs-3 text-muted-foreground">{children}</SiteText>
    );
}

/** Renders a table of a guide. */
export function GuideTable({
    label,
    head,
    rows,
}: {
    /** What the table holds, for a screen reader. */
    label: string;
    head: Array<string>;
    rows: Array<Array<ReactNode>>;
}): JSX.Element {
    return (
        <FramedTable aria-label={label} className="mbs-3">
            <TableHeader>
                <TableRow>
                    {head.map((title) => (
                        <TableHead key={title}>{title}</TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((cells, row) => (
                    <TableRow key={row}>
                        {cells.map((cell, index) => (
                            <TableCell key={head[index]}>{cell}</TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </FramedTable>
    );
}
