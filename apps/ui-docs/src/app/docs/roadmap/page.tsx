import type { JSX } from "react";
import { ExternalLinkIcon } from "lucide-react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";
import { ELEMENT_CATEGORIES } from "../_data/elements.data";
import { roadmapBugsData, roadmapFeaturesData } from "./_data/roadmap.data";

import { Badge } from "@/components/ui/badge";
import { SiteLink } from "@/app/_components/site/SiteLink";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";
import { SectionPattern } from "../_components/PagePattern";

/** The ideas for elements, in the order of the groups of the Components page. */
const features = ELEMENT_CATEGORIES.flatMap((category) =>
    roadmapFeaturesData.filter((item) => item.category === category),
);

export const metadata = createMetadata(
    "Roadmap",
    "Ideas for the next components of linen-ui, and how to suggest one.",
);

/** Renders the page about what may come. */
export default function RoadmapPage(): JSX.Element {
    return (
        <div>
            <PageHeader>
                <SiteText id="roadmap" as="heading" data-quick-link="true">
                    Roadmap
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    These are ideas for components that may come later. None of
                    them has a date yet, and your feedback helps to choose which
                    one is built first.
                </SiteText>
            </PageHeader>

            <div
                id="features"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                <SiteText as="title">Features</SiteText>
                <div className="mbs-3 md:overflow-hidden md:rounded-xl md:border">
                    <Table
                        aria-label="Ideas for components"
                        density="spacious"
                        listBelow="tablet"
                    >
                        <TableHeader className="bg-background-light">
                            <TableRow>
                                <TableHead>Element</TableHead>
                                <TableHead className="hidden laptop:table-cell">
                                    Description
                                </TableHead>
                                <TableHead>Category</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {features.map((item) => (
                                <TableRow
                                    key={item.feature}
                                    className="transition-colors hover:bg-muted-accent md:last:border-b-0"
                                >
                                    <TableCell className="max-w-none font-medium laptop:whitespace-nowrap">
                                        {item.feature}
                                        {/* A tablet has no room for the column. */}
                                        <span className="mbs-0.5 hidden font-normal text-muted-foreground md:block laptop:hidden">
                                            {item.description}
                                        </span>
                                    </TableCell>
                                    <TableCell className="hidden max-w-none text-muted-foreground laptop:table-cell">
                                        {item.description}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="secondary-light"
                                            className="whitespace-nowrap"
                                        >
                                            {item.category}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <SectionPattern place={1} />
            <div
                id="bugs"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                <SiteText as="title">Bugs</SiteText>
                <div className="mbs-3 md:overflow-hidden md:rounded-xl md:border">
                    <Table
                        aria-label="Known bugs"
                        density="spacious"
                        listBelow="tablet"
                    >
                        <TableHeader className="bg-background-light">
                            <TableRow>
                                <TableHead>Bug</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {roadmapBugsData.length === 0 && (
                                <TableRow className="md:border-b-0">
                                    <TableCell className="max-w-none text-muted-foreground">
                                        No known bugs right now.
                                    </TableCell>
                                </TableRow>
                            )}
                            {roadmapBugsData.map((item) => (
                                <TableRow
                                    key={item.feature}
                                    className="transition-colors hover:bg-muted-accent md:last:border-b-0"
                                >
                                    <TableCell className="font-medium">
                                        {item.feature}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <SiteText
                id="suggestions"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Have something to suggest?
            </SiteText>

            <div className="mbs-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <SiteLink
                    href={URLS.PACKAGE_URLS.GITHUB_ISSUES_FEATURE_REQUEST}
                    target="_blank"
                    className="text-secondary-dark"
                >
                    Ask for a feature <ExternalLinkIcon className="size-4" />
                </SiteLink>
                <SiteLink
                    href={URLS.PACKAGE_URLS.GITHUB_ISSUES_BUG_REPORT}
                    target="_blank"
                    className="text-secondary-dark"
                >
                    Raise an issue <ExternalLinkIcon className="size-4" />
                </SiteLink>
                <SiteLink
                    href={URLS.PACKAGE_URLS.GITHUB_ISSUES_CHOOSE}
                    target="_blank"
                    className="text-secondary-dark"
                >
                    Share feedback <ExternalLinkIcon className="size-4" />
                </SiteLink>
            </div>

            <SiteText className="mbs-3">
                Suggest a feature, raise an issue, or share feedback on GitHub.
                We welcome any and all feedback. We will try to address all
                issues and features as soon as possible.
            </SiteText>
        </div>
    );
}
