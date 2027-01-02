import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Text } from "@/components/ui/text";

export function TextDefaultDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-2xl flex-col gap-8">
            <header className="flex flex-col gap-2">
                <Text variant="tag" color="secondary">
                    Guide
                </Text>
                <Text as="h2" variant="display" className="text-balance">
                    Good words make a page easy to read
                </Text>
                <Text variant="subtitle" color="muted">
                    Give each text a clear job, and people find what they need.
                </Text>
            </header>

            <figure className="flex flex-col gap-1.5">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/61.webp`}
                    alt="A calm gray sea"
                    className="h-48 w-full rounded-xl object-cover mobile:h-64"
                />
                <figcaption>
                    <Text as="span" variant="small">
                        A calm page works like a calm sea.
                    </Text>
                </figcaption>
            </figure>

            <section className="flex flex-col">
                <Text as="h3" variant="title">
                    Start with one big line
                </Text>
                <Text>
                    Use the largest size once, at the top. Below it, let smaller
                    headings split the page into parts that are quick to scan.
                </Text>
            </section>
        </article>
    );
}
