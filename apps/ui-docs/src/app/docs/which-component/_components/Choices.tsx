import type { JSX } from "react";
import { MoveRightIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";
import { findElement } from "@/app/docs/_data/elements.data";
import type { ChoiceGroupType } from "../_data/choices.data";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";

/**
 * Renders a card for each element of a group, with when to use it. The whole card
 * goes to the page of the element.
 */
export function Choices({
    choices,
}: Pick<ChoiceGroupType, "choices">): JSX.Element {
    return (
        <div className="@container mbs-3">
            <ul className="grid gap-4 @mobile:grid-cols-2 @tablet:grid-cols-3">
                {choices.map(({ slug, when }) => (
                    <li
                        key={slug}
                        className="group relative rounded-xl border bg-background transition hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none"
                    >
                        <div className="p-4">
                            <SiteText className="text-lg leading-6 font-semibold">
                                <SiteLink
                                    href={`${URLS.DOCS}/elements/${slug}`}
                                    // The link covers the card.
                                    className="gap-2 text-lg leading-6 font-semibold text-primary group-hover:text-secondary-dark after:absolute after:inset-0 after:rounded-xl"
                                >
                                    {findElement(slug)?.title}
                                    <MoveRightIcon
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </SiteLink>
                            </SiteText>
                            <SiteText
                                as="body-small"
                                className="text-sm text-muted-foreground"
                            >
                                {when}
                            </SiteText>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
