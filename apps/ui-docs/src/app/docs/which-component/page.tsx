import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { List, ListItem } from "@/components/ui/list";
import { Guide, GuideSection, GuideText } from "../_components/Guide";
import { Choices } from "./_components/Choices";
import { CHOICE_GROUPS } from "./_data/choices.data";

export const metadata = createMetadata(
    "Which Component",
    "Dialog or Sheet, Select or Radio Group, Toast or Alert: how to choose between components that look alike.",
);

/** Renders the guide that compares elements with a similar job. */
export default function WhichComponentPage(): JSX.Element {
    return (
        <Guide
            name="which-component"
            title="Which Component"
            intro="Some components do nearly the same job. Find what you want to do, and see which one fits it best."
        >
            {CHOICE_GROUPS.map(({ id, title, rule, choices }) => (
                <GuideSection key={id} id={id} title={title}>
                    <GuideText>{rule}</GuideText>
                    <Choices choices={choices} />
                </GuideSection>
            ))}

            <GuideSection id="still-unsure" title="Still unsure?">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Take the one that hides less. What is on the page is
                        found, and what is behind a button is often missed.
                    </ListItem>
                    <ListItem>
                        Use the same component for the same job on every page of
                        your app.
                    </ListItem>
                    <ListItem>
                        Search the{" "}
                        <SiteLink href={`${URLS.DOCS}/components`}>
                            Components
                        </SiteLink>{" "}
                        page by what you want to do. It also knows the names
                        other libraries use.
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
