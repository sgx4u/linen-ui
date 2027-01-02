import type { JSX } from "react";

import { createMetadata } from "@/app/seo";

import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";
import { CardsBrowser } from "./_components/CardsBrowser";

export const metadata = createMetadata(
    "Cards",
    "Small finished cards built with the components of linen-ui, from a checkout to a chat. Copy the code of any of them.",
);

/** Renders the page that lists every card of the first page. */
export default function CardsPage(): JSX.Element {
    return (
        <div className="@container">
            <PageHeader>
                <SiteText id="cards" as="heading" data-quick-link="true">
                    Cards
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Small finished pieces of real screens, each built by mixing
                    the components of the library. Copy the code of one into
                    your project and change it as you like. Its first line is
                    the command that adds the components it needs.
                </SiteText>
            </PageHeader>

            <CardsBrowser />
        </div>
    );
}
