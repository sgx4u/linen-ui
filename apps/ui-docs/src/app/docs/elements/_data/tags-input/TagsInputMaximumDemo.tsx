"use client";

import { useState, type ReactElement } from "react";

import { TagsInput } from "@/components/ui/tags-input";

/** No more than three, with a count. */
export function TagsInputMaximumDemo(): ReactElement {
    const [tags, setTags] = useState<readonly string[]>(["Tokens"]);

    return (
        <div className="w-full max-w-sm">
            <TagsInput
                label="Pinned topics"
                value={tags}
                onValueChange={setTags}
                max={3}
                aria-describedby="pinned-count"
                placeholder="Add a topic"
            />
            <p
                id="pinned-count"
                className="mt-1.5 text-end text-xs text-muted-foreground"
            >
                {tags.length} of 3
            </p>
        </div>
    );
}
