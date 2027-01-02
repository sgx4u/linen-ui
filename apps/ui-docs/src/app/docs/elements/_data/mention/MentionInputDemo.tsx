"use client";

import type { JSX } from "react";

import { Input } from "@/components/ui/input";
import { Mention } from "@/components/ui/mention";

const roles = [
    "Theme Designer",
    "Docs Writer",
    "Page Builder",
    "Code Reviewer",
].map((name) => ({ value: name, label: name }));

export function MentionInputDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm">
            <Mention triggers={[{ character: "@", options: roles }]}>
                <Input label="Ask for a review" placeholder="@ a role" />
            </Mention>
        </div>
    );
}
