"use client";

import { type JSX, useState } from "react";
import { MoveRightIcon } from "lucide-react";

import {
    ELEMENT_CATEGORIES,
    type ElementInfoType,
} from "../../_data/elements.data";
import { URLS } from "@/constants/url.constant";
import { APP } from "@/constants/app.constant";
import { IMAGES } from "@/constants/image.constant";

import { findComponents } from "@/app/_components/search/search.util";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { ComponentsViewSlot } from "./ComponentsViewSlot";
import { useComponentsViewStore } from "@/app/_store/components-view.store";

type ComponentsListPropsType = {
    components: Array<ElementInfoType>;
};

/** Renders how many components there are, beside a title. */
function Count({ value }: { value: number }): JSX.Element {
    return (
        <Badge variant="secondary" className="relative tabular-nums">
            {value}
            <span className="sr-only">
                {" "}
                {value === 1 ? "component" : "components"}
            </span>
        </Badge>
    );
}

/**
 * Renders the picture of a component over its card, in the open theme. The
 * script `scripts/previews.mjs` takes them.
 */
function Preview({ slug }: { slug: string }): JSX.Element {
    const path = `${URLS.IMAGE_URLS.PREVIEWS}/${slug}`;

    return (
        <span className="-mx-4 -mbs-4 mbe-3 block self-stretch border-b">
            <Image
                src={`${path}.webp`}
                alt=""
                loading="lazy"
                className="aspect-video w-full object-cover dark:hidden"
            />
            <Image
                src={`${path}-dark.webp`}
                alt=""
                loading="lazy"
                className="hidden aspect-video w-full object-cover dark:block"
            />
        </span>
    );
}

type ElementsPropsType = {
    elements: Array<ElementInfoType>;
};

/** Renders a card with a picture for each element. */
function Cards({ elements }: ElementsPropsType): JSX.Element {
    return (
        <div className="mbs-3 grid gap-4 @mobile:grid-cols-2 @tablet:grid-cols-3">
            {elements.map((component) => (
                <SiteLink
                    key={component.slug}
                    href={`${URLS.DOCS}/elements/${component.slug}`}
                    className="group flex h-full w-full flex-col items-start justify-start gap-0 overflow-hidden rounded-xl border bg-background p-4 transition hover:-translate-y-1 hover:shadow-xl"
                >
                    <Preview slug={component.slug} />
                    <Badge variant="secondary-light" className="w-max">
                        {component.slug}
                    </Badge>
                    <SiteText
                        as="subtitle"
                        className="mbs-3 flex items-center gap-2 text-lg leading-6 text-primary group-hover:text-secondary-dark laptop:text-lg laptop:leading-6"
                    >
                        {component.title} <MoveRightIcon className="size-4" />
                    </SiteText>
                    <SiteText
                        as="body-small"
                        className="whitespace-normal text-muted-foreground"
                    >
                        {component.description}
                    </SiteText>
                </SiteLink>
            ))}
        </div>
    );
}

/** Renders the name of each element alone, in columns. */
function Names({ elements }: ElementsPropsType): JSX.Element {
    return (
        <ul className="mbs-3 grid grid-cols-2 gap-4 @tablet:grid-cols-3 @tablet:gap-x-6">
            {elements.map(({ slug, title }) => (
                <li key={slug}>
                    <SiteLink
                        href={`${URLS.DOCS}/elements/${slug}`}
                        className="justify-start text-start text-base font-medium whitespace-normal"
                    >
                        {title}
                    </SiteLink>
                </li>
            ))}
        </ul>
    );
}

/**
 * Renders a card or only the name of each element, with a field that filters
 * them, a switch that puts them in groups by category and one for the names.
 */
export function ComponentsList({
    components,
}: ComponentsListPropsType): JSX.Element {
    const [search, setSearch] = useState("");
    const setIsGrouped = useComponentsViewStore((state) => state.setIsGrouped);
    const setIsListView = useComponentsViewStore(
        (state) => state.setIsListView,
    );

    const filteredComponents = findComponents(components, search);

    // A category in which nothing fits the search is left out.
    const categoryGroups = ELEMENT_CATEGORIES.map((category) => ({
        title: category as string,
        elements: filteredComponents.filter(
            (component) => component.category === category,
        ),
    })).filter(({ elements }) => elements.length > 0);
    const allElements =
        filteredComponents.length > 0
            ? [{ title: "Elements", elements: filteredComponents }]
            : [];

    return (
        <>
            <div className="mbs-12 flex flex-col items-center gap-3 laptop:mbs-16 @mobile:flex-row @mobile:justify-between @mobile:gap-6">
                <SiteText as="title" className="flex items-center gap-2">
                    Browse components
                    <Count value={components.length} />
                </SiteText>
                <Input
                    name="components-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search components..."
                    aria-label="Search components"
                    className="w-auto"
                />
            </div>

            <div className="mbs-3 flex flex-wrap justify-center gap-x-4 gap-y-2 @mobile:justify-start">
                <ComponentsViewSlot choice="isGrouped">
                    {(isGrouped) => (
                        <Switch
                            name="components-by-category"
                            size="sm"
                            label="Group by category"
                            checked={isGrouped}
                            onCheckedChange={setIsGrouped}
                        />
                    )}
                </ComponentsViewSlot>
                <ComponentsViewSlot choice="isListView">
                    {(isListView) => (
                        <Switch
                            name="components-list-view"
                            size="sm"
                            label="Show list view"
                            checked={isListView}
                            onCheckedChange={setIsListView}
                        />
                    )}
                </ComponentsViewSlot>
            </div>

            <div id="elements" className="mbs-8" data-quick-link="true">
                <p role="status" className="text-muted-foreground">
                    {filteredComponents.length === 0 &&
                        `No component matches "${search}".`}
                </p>
                <ComponentsViewSlot choice="isGrouped">
                    {(isGrouped) => (
                        <div className="space-y-8 laptop:space-y-12">
                            {(isGrouped ? categoryGroups : allElements).map(
                                ({ title, elements }) => (
                                    <div key={title}>
                                        <SiteText
                                            as="subtitle"
                                            className="flex items-center gap-2"
                                        >
                                            {title}
                                            <Count value={elements.length} />
                                        </SiteText>
                                        <ComponentsViewSlot choice="isListView">
                                            {(isListView) =>
                                                isListView ? (
                                                    <Names
                                                        elements={elements}
                                                    />
                                                ) : (
                                                    <Cards
                                                        elements={elements}
                                                    />
                                                )
                                            }
                                        </ComponentsViewSlot>
                                    </div>
                                ),
                            )}
                        </div>
                    )}
                </ComponentsViewSlot>
            </div>

            <div className="mbs-12 flex items-center justify-between gap-6 laptop:mbs-16">
                <div>
                    <SiteText as="title" className="text-muted-foreground">
                        More components may come
                    </SiteText>
                    <SiteText className="text-muted-foreground">
                        The roadmap has the ideas for them. Follow us on
                        X/Twitter to stay updated.
                    </SiteText>
                </div>

                <div>
                    <Button asChild size="icon-lg" aria-label="X/Twitter">
                        <a
                            href={APP.URL.X}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Image
                                src={IMAGES.ICON.X}
                                alt=""
                                className="size-5 invert dark:invert-0"
                            />
                        </a>
                    </Button>
                </div>
            </div>
        </>
    );
}
