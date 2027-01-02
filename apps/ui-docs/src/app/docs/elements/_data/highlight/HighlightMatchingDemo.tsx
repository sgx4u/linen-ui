"use client";

import { type JSX, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Highlight } from "@/components/ui/highlight";
import { Input } from "@/components/ui/input";

const TEXT = "Put a Card on your page and give the card a title. Cards in a grid keep the same height, so a row of cards looks calm. A Card can also be a link, and then the whole card opens the page.";

export function HighlightMatchingDemo(): JSX.Element {
    const [query, setQuery] = useState("card");
    const [isSameCase, setIsSameCase] = useState(false);
    const [isWhole, setIsWhole] = useState(false);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <Input
                label="Find in the text"
                name="highlight-matching"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                <Checkbox
                    label="Match the case"
                    checked={isSameCase}
                    onCheckedChange={(checked) =>
                        setIsSameCase(checked === true)
                    }
                />
                <Checkbox
                    label="Whole words only"
                    checked={isWhole}
                    onCheckedChange={(checked) => setIsWhole(checked === true)}
                />
            </div>
            <p className="rounded-xl bg-muted-accent p-3 text-sm">
                <Highlight
                    text={TEXT}
                    query={query}
                    caseSensitive={isSameCase}
                    wholeWord={isWhole}
                />
            </p>
        </div>
    );
}
