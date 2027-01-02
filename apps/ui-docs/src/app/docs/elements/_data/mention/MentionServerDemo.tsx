"use client";

import type { JSX } from "react";

import { Mention, type MentionOptionType } from "@/components/ui/mention";
import { Textarea } from "@/components/ui/textarea";

const pages = [
    "Accessibility",
    "Commands",
    "Components",
    "Configuration",
    "Installation",
    "Releases",
    "Styling",
];

/** Stands for a request to a server, which takes a moment. */
function search(
    query: string,
    signal: AbortSignal,
): Promise<MentionOptionType[]> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            resolve(
                pages
                    .filter((page) =>
                        page.toLowerCase().includes(query.toLowerCase()),
                    )
                    .map((page) => ({ value: page, label: page })),
            );
        }, 600);
        signal.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(signal.reason);
        });
    });
}

export function MentionServerDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md">
            <Mention
                triggers={[
                    {
                        character: "@",
                        onSearch: search,
                        emptyText: "No such page",
                    },
                ]}
            >
                <Textarea
                    label="Link a page"
                    placeholder="Type @ and a page name"
                    rows={3}
                />
            </Mention>
        </div>
    );
}
