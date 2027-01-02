import type { JSX, ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { DocsDemoType } from "../../_types/docs-data.type";

import { createElementMetadata } from "@/app/seo";
import { ELEMENTS, findElement } from "../../_data/elements.data";

import { loadCode } from "@/app/docs/_utils/load-code.util";
import {
    getApiTables,
    getFolders,
    getRelatedElements,
    getSourceUrl,
} from "../../_utils/element-source.util";
import { ACCESSIBILITY } from "../_data/accessibility.data";
import { COMPOSITION } from "../_data/composition.data";
import { loadDocsElement } from "../_data/load-docs-element.util";

import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../../_components/PageHeader";
import { ReleaseTimeline } from "../../_components/ReleaseTimeline";
import { Demo } from "../_data/Demo";
import { Accessibility } from "./_components/Accessibility";
import { ApiTable } from "./_components/ApiTable";
import { Composition } from "./_components/Composition";
import { DemoCode } from "./_components/DemoCode";
import { Example } from "./_components/Example";
import { Installation } from "./_components/Installation";
import { RelatedElements } from "./_components/RelatedElements";
import { SectionPattern } from "../../_components/PagePattern";

/** The whole page depends on the element, so a link shows it once it is loaded. */
export const instant = false;

/** Lists the page of every element, so each is built once. */
export function generateStaticParams(): Array<{ name: string }> {
    return ELEMENTS.map(({ slug }) => ({ name: slug }));
}

type ElementPagePropsType = {
    params: Promise<{ name: string }>;
};

/** Names the page after its element. */
export async function generateMetadata({
    params,
}: ElementPagePropsType): Promise<Metadata> {
    const element = findElement((await params).name);
    if (element === undefined) return {};

    return createElementMetadata(element);
}

/** Renders a demo with what goes around it. */
function drawDemo(
    element: string,
    { file, wrap }: Omit<DocsDemoType, "title" | "description">,
): ReactNode {
    const demo = <Demo element={element} file={file} />;

    return wrap?.(demo) ?? demo;
}

/** Renders one section of examples, each with its code. */
function DemoSection({
    id,
    title,
    description,
    element,
    demos,
}: {
    id: string;
    title: string;
    /** What the examples are. */
    description: string;
    /** The end of the address of the element. */
    element: string;
    demos: Array<DocsDemoType>;
}): JSX.Element | null {
    if (demos.length === 0) return null;

    return (
        <div id={id} data-quick-link="true">
            <SiteText as="title" className="mbs-12 laptop:mbs-16">
                {title}
            </SiteText>
            <SiteText className="text-muted-foreground">{description}</SiteText>
            <div>
                {demos.map((demo) => (
                    <Example
                        key={demo.title}
                        title={demo.title}
                        description={demo.description}
                        code={loadCode(
                            `src/app/docs/elements/_data/${element}/${demo.file}`,
                        )}
                        demo={{ element, file: demo.file }}
                    >
                        {drawDemo(element, demo)}
                    </Example>
                ))}
            </div>
        </div>
    );
}

/** Renders the page of one element. */
export default async function ElementPage({
    params,
}: ElementPagePropsType): Promise<JSX.Element> {
    const { name } = await params;

    const info = findElement(name);
    const docs = await loadDocsElement(name);
    if (info === undefined || docs === undefined) return notFound();

    const modules = getFolders(name).slice(1);
    const modulesDescription = [
        "Ready-to-use compositions you can drop in without wiring the element pieces yourself.",
        ...(modules.length === 0
            ? []
            : [
                  `Add ${modules.length === 1 ? "it" : "them"} with "add ${modules.join(" ")}".`,
              ]),
    ].join(" ");
    const apiTables = getApiTables(name, docs.api);
    const composition = COMPOSITION[name];
    const accessibility = ACCESSIBILITY[name];
    const related = getRelatedElements(name);

    return (
        <div>
            <PageHeader
                page={{
                    path: `/docs/elements/${name}`,
                    title: info.title,
                    source: getSourceUrl(name),
                }}
            >
                <SiteText
                    id="introduction"
                    as="heading"
                    data-quick-link="Introduction"
                >
                    {info.title}
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    {info.description}
                </SiteText>
            </PageHeader>

            <div
                id="demo"
                className="mbs-6 rounded-xl border bg-background"
                data-quick-link="true"
            >
                {/* The titles in a demo are then under one of the page. */}
                <h2 className="sr-only">Demo</h2>
                {/* What a demo raises stays under the bar at the top. An open dialog that
                    is not modal stays over the examples after it. */}
                <div className="relative isolate flex items-center justify-center px-2 py-16 text-sm has-[dialog[open]]:z-20 mobile:px-4 tablet:px-8">
                    {drawDemo(name, docs.demo)}
                </div>
                <DemoCode
                    title={info.title}
                    code={loadCode(
                        `src/app/docs/elements/_data/${name}/${docs.demo.file}`,
                    )}
                />
            </div>

            <div id="installation" data-quick-link="true">
                <SiteText as="title" className="mbs-12 laptop:mbs-16">
                    Installation
                </SiteText>
                <SiteText className="text-muted-foreground">
                    For easiest installation, use the CLI.
                </SiteText>
                <Installation name={name} />
            </div>

            {composition !== undefined && (
                <div id="composition" data-quick-link="true">
                    <SiteText as="title" className="mbs-12 laptop:mbs-16">
                        Composition
                    </SiteText>
                    <SiteText className="text-muted-foreground">
                        Where each part goes. Leave out the ones you do not
                        need.
                    </SiteText>
                    <Composition {...composition} />
                </div>
            )}

            {docs.examples.length > 0 && <SectionPattern place={1} />}
            <DemoSection
                id="examples"
                title="Examples"
                description="Different variants of the component."
                element={name}
                demos={docs.examples}
            />
            <DemoSection
                id="modules"
                title="Modules"
                description={modulesDescription}
                element={name}
                demos={docs.modules}
            />

            {apiTables.length > 0 && <SectionPattern place={2} />}
            {apiTables.length > 0 && (
                <div id="api" data-quick-link="API Reference">
                    <SiteText as="title" className="mbs-12 laptop:mbs-16">
                        API Reference
                    </SiteText>
                    <SiteText className="text-muted-foreground">
                        Props, types and their default values for the component.
                        Required props are marked with a{" "}
                        <SiteText as="span" color="danger">
                            *
                        </SiteText>{" "}
                        mark.
                    </SiteText>

                    <div>
                        {apiTables.map((table) => (
                            <ApiTable key={table.name} table={table} />
                        ))}
                    </div>
                </div>
            )}

            {accessibility !== undefined && <SectionPattern place={3} />}
            {accessibility !== undefined && (
                <div id="accessibility" data-quick-link="true">
                    <SiteText as="title" className="mbs-12 laptop:mbs-16">
                        Accessibility
                    </SiteText>
                    <SiteText className="text-muted-foreground">
                        {accessibility.keys.length > 0
                            ? "The keys that work, and what to give the component so that everyone can use it."
                            : "What to know so that everyone can use it."}
                    </SiteText>
                    <Accessibility {...accessibility} />
                </div>
            )}

            {related.length > 0 && (
                <div id="related" data-quick-link="Related">
                    <SiteText as="title" className="mbs-12 laptop:mbs-16">
                        Related components
                    </SiteText>
                    <RelatedElements groups={related} />
                </div>
            )}

            <div id="changelog" data-quick-link="true">
                <SiteText as="title" className="mbs-12 laptop:mbs-16">
                    Changelog
                </SiteText>
                <SiteText className="text-muted-foreground">
                    Latest updates and changes to the component.
                </SiteText>

                <ReleaseTimeline
                    size="xs"
                    className="mbs-3 gap-6"
                    releases={docs.changelog.map((change) => ({
                        version: change.version,
                        content: (
                            <SiteText
                                as="body-small"
                                className="text-muted-foreground"
                            >
                                {change.description}
                            </SiteText>
                        ),
                    }))}
                />
            </div>
        </div>
    );
}
