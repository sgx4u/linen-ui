import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { ELEMENTS } from "../_data/elements.data";

import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";

import { ComponentsList } from "./_components/ComponentsList";

export const metadata = createMetadata(
    "Components",
    "Every component of linen-ui by category, with examples, code and props.",
);

/** Renders the page that lists every element. */
export default function ComponentsPage(): JSX.Element {
    return (
        <div className="@container">
            <PageHeader>
                <SiteText id="components" as="heading" data-quick-link="true">
                    Components
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    This is a list of all the components that are available in
                    linen-ui library. Use the filter to jump to a specific
                    component or scroll through the full directory.
                </SiteText>
            </PageHeader>

            <ComponentsList components={ELEMENTS} />
        </div>
    );
}
