"use client";

import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { TagsInput } from "@/components/ui/tags-input";

const list = "Button, Card, Dialog, Field, Input, Select";

/** A list from somewhere else is split into its tags. */
export function TagsInputPasteDemo(): ReactElement {
    const [tags, setTags] = useState<readonly string[]>([]);

    return (
        <div className="flex w-full max-w-sm flex-col items-start gap-3">
            <Button
                variant="outline"
                size="sm"
                onClick={async () => navigator.clipboard.writeText(list)}
            >
                Copy a list
            </Button>
            <TagsInput
                label="Components to review"
                value={tags}
                onValueChange={setTags}
                placeholder="Paste a list"
            />
            <Button
                variant="ghost"
                size="sm"
                disabled={tags.length === 0}
                focusableWhenDisabled
                onClick={() => {
                    setTags([]);
                }}
            >
                Clear all
            </Button>
        </div>
    );
}
