import type { JSX } from "react";
import { ExternalLinkIcon } from "lucide-react";

import { createMetadata } from "@/app/seo";
import { APP } from "@/constants/app.constant";
import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { List, ListItem } from "@/components/ui/list";
import { Separator } from "@/components/ui/separator";
import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";
import { TextFormat } from "@/components/ui/text-format";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "Contributing",
    "Report a bug in linen-ui, suggest something new or send code.",
);

/** Renders the page about bug reports, suggestions and pull requests. */
export default function ContributingPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{
                    path: "/docs/contributing",
                    title: 'guide "Contributing"',
                }}
            >
                <SiteText id="contributing" as="heading" data-quick-link="true">
                    Contributing
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    You can help by reporting bugs, sharing new suggestions and
                    sending code.
                </SiteText>
            </PageHeader>

            <SiteText
                id="bug-report"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Report a bug
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Found a bug? Open an issue with the bug report template so we
                can reproduce and fix it.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <SiteLink
                        href={URLS.PACKAGE_URLS.GITHUB_ISSUES_BUG_REPORT}
                        target="_blank"
                        className="text-secondary-dark"
                    >
                        Submit a bug report
                        <ExternalLinkIcon className="size-4" />
                    </SiteLink>
                </ListItem>
            </List>

            <SiteText
                id="suggestions"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Suggest something new
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Have an idea for a new component, feature, or improvement? Tell
                us in the form for a feature request.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <SiteLink
                        href={URLS.PACKAGE_URLS.GITHUB_ISSUES_FEATURE_REQUEST}
                        target="_blank"
                        className="text-secondary-dark"
                    >
                        Submit a feature request
                        <ExternalLinkIcon className="size-4" />
                    </SiteLink>
                </ListItem>
            </List>

            <SectionPattern place={1} />
            <SiteText
                id="pull-requests"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Send code
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Pull requests are welcome. For a new component or a larger
                change, open an issue first, so we can agree on it before you
                write it.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Fork the repository and make a branch from{" "}
                    <TextFormat>develop</TextFormat>, one change per branch.
                </ListItem>
                <ListItem>
                    Add tests for the behavior you change, and run{" "}
                    <TextFormat>pnpm check</TextFormat>.
                </ListItem>
                <ListItem>
                    Open a pull request into <TextFormat>develop</TextFormat>.
                </ListItem>
                <ListItem>
                    <SiteLink
                        href={URLS.PACKAGE_URLS.GITHUB_CONTRIBUTING}
                        target="_blank"
                        className="text-secondary-dark"
                    >
                        Read the full contribution guide
                        <ExternalLinkIcon className="size-4" />
                    </SiteLink>
                </ListItem>
            </List>

            <SiteText
                id="communication"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Communication
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Use <TextFormat>GitHub issues</TextFormat> for bugs and
                    suggestions:{" "}
                    <SiteLink
                        href={URLS.PACKAGE_URLS.GITHUB_ISSUES_CHOOSE}
                        target="_blank"
                        className="text-secondary-dark"
                    >
                        Choose an issue type
                        <ExternalLinkIcon className="size-4" />
                    </SiteLink>
                    .
                </ListItem>
                <ListItem className="space-x-4">
                    You can also share ideas via{" "}
                    <TextFormat>X or LinkedIn:</TextFormat>{" "}
                    <SiteLink
                        href={APP.URL.X}
                        target="_blank"
                        className="ps-1 align-bottom text-secondary-dark"
                    >
                        <Image
                            src={IMAGES.ICON.X}
                            alt="X"
                            className="size-5 dark:invert"
                        />{" "}
                        @sgx4u
                    </SiteLink>
                    <Separator
                        orientation="vertical"
                        className="inline-block h-6 bg-muted align-bottom"
                    />
                    <SiteLink
                        href={APP.URL.LINKEDIN}
                        target="_blank"
                        className="align-bottom text-secondary-dark"
                    >
                        <Image
                            src={IMAGES.ICON.LINKEDIN}
                            alt="LinkedIn"
                            className="size-5.5"
                        />{" "}
                        @sgx4u
                    </SiteLink>
                    .
                </ListItem>
            </List>
        </div>
    );
}
