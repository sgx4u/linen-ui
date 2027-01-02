"use client";

import type { ReactElement } from "react";

import { TagsInput } from "@/components/ui/tags-input";

const looks = {
    Ready: "success-light",
    "Needs review": "warn-light",
    Blocked: "danger-light",
} as const;

/** The color of a tag follows its words. */
export function TagsInputColorsDemo(): ReactElement {
    return (
        <div className="w-full max-w-sm">
            <TagsInput
                label="Page status"
                options={Object.keys(looks)}
                defaultValue={["Ready", "Needs review", "Draft"]}
                tagVariant={(tag) =>
                    looks[tag as keyof typeof looks] ?? "muted-outline"
                }
            />
        </div>
    );
}
