import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { releaseData } from "./_data/release.data";

import { List, ListItem } from "@/components/ui/list";
import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";
import { ReleaseTimeline } from "../_components/ReleaseTimeline";

export const metadata = createMetadata(
    "Releases",
    "What each version of linen-ui adds, changes and fixes.",
);

/** Renders the page about every version. */
export default function ReleasesPage(): JSX.Element {
    return (
        <div>
            <PageHeader>
                <SiteText id="releases" as="heading" data-quick-link="true">
                    Releases
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Track every change published to linen-ui. The source of each
                    version is in the GitHub repository.
                </SiteText>
            </PageHeader>

            <div
                id="timeline"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                <SiteText as="title">Timeline</SiteText>
                <ReleaseTimeline
                    size="sm"
                    className="mbs-3 gap-6"
                    releases={releaseData.map((release) => ({
                        version: release.version,
                        content: (
                            <>
                                <SiteText
                                    as="body-small"
                                    className="text-muted-foreground"
                                >
                                    {release.date}
                                </SiteText>
                                {release.highlights.map(({ label, values }) => (
                                    <div key={label} className="mbs-3">
                                        <SiteText
                                            as="body-small"
                                            className="font-semibold"
                                        >
                                            {label}
                                        </SiteText>
                                        <List className="ms-4 mbs-1.5 space-y-1.5">
                                            {values.map((value) => (
                                                <ListItem key={value}>
                                                    {value}
                                                </ListItem>
                                            ))}
                                        </List>
                                    </div>
                                ))}
                            </>
                        ),
                    }))}
                />
            </div>
        </div>
    );
}
