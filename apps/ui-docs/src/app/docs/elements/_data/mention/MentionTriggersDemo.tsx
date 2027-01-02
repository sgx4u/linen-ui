"use client";

import type { JSX } from "react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import { Mention, type MentionTriggerType } from "@/components/ui/mention";

const roles = [
    "Theme Designer",
    "Docs Writer",
    "Page Builder",
    "Code Reviewer",
].map((name) => ({ value: name, label: name }));

const tags: MentionTriggerType = {
    character: "#",
    options: ["accessibility", "bug", "docs", "theming"].map((tag) => ({
        value: tag,
        label: tag,
    })),
    insert: ({ label }) => `#${label} `,
};

const reactions: MentionTriggerType = {
    character: ":",
    options: [
        { value: "👍", label: "thumbsup" },
        { value: "🎉", label: "tada" },
        { value: "🚀", label: "rocket" },
        { value: "👀", label: "eyes" },
    ].map((option) => ({ ...option, icon: option.value })),
    insert: ({ value }) => `${value} `,
};

export function MentionTriggersDemo(): JSX.Element {
    return (
        <InputGroup className="w-full max-w-md">
            <Mention
                triggers={[{ character: "@", options: roles }, tags, reactions]}
            >
                <InputGroupTextarea
                    aria-label="New issue"
                    placeholder="Describe the issue"
                    rows={3}
                />
            </Mention>
            <InputGroupAddon place="bottom">
                <span className="text-xs">
                    @ for a role, # for a tag, : for an emoji
                </span>
            </InputGroupAddon>
        </InputGroup>
    );
}
