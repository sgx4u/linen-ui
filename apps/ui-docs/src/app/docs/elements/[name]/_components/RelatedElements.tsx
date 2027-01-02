import { Fragment, type JSX } from "react";

import type { ElementInfoType } from "@/app/docs/_data/elements.data";
import { URLS } from "@/constants/url.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";

/** Renders the elements that belong with this one, in named rows of links. */
export function RelatedElements({
    groups,
}: {
    groups: Array<{ title: string; elements: Array<ElementInfoType> }>;
}): JSX.Element {
    return (
        <dl className="mbs-3 grid gap-x-6 gap-y-3 tablet:grid-cols-[max-content_1fr]">
            {groups.map(({ title, elements }) => (
                <Fragment key={title}>
                    <dt className="text-muted-foreground">{title}</dt>
                    <dd className="flex flex-wrap gap-x-4 gap-y-2 max-tablet:mbe-2">
                        {elements.map((element) => (
                            <SiteLink
                                key={element.slug}
                                href={`${URLS.DOCS}/elements/${element.slug}`}
                                className="text-secondary-dark"
                            >
                                {element.title}
                            </SiteLink>
                        ))}
                    </dd>
                </Fragment>
            ))}
        </dl>
    );
}
