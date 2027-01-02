"use client";

import type { JSX } from "react";
import {
    CalendarIcon,
    CodeIcon,
    Heading2Icon,
    ListChecksIcon,
} from "lucide-react";

import { Mention, type MentionTriggerType } from "@/components/ui/mention";
import { Textarea } from "@/components/ui/textarea";

const blocks: Record<string, () => string> = {
    heading: () => "## ",
    date: () => `${new Date().toLocaleDateString("en-US")} `,
    code: () => "```\n\n```\n",
    tasks: () => "- [ ] ",
};

const commands: MentionTriggerType = {
    character: "/",
    options: [
        {
            value: "heading",
            label: "Heading",
            description: "A section title",
            icon: <Heading2Icon className="size-4" aria-hidden="true" />,
        },
        {
            value: "date",
            label: "Date",
            description: "The day of today",
            icon: <CalendarIcon className="size-4" aria-hidden="true" />,
        },
        {
            value: "code",
            label: "Code block",
            description: "A fenced block",
            icon: <CodeIcon className="size-4" aria-hidden="true" />,
        },
        {
            value: "tasks",
            label: "Task list",
            keywords: ["todo"],
            description: "A box to check",
            icon: <ListChecksIcon className="size-4" aria-hidden="true" />,
        },
    ],
    insert: ({ value }) => blocks[value]?.() ?? "",
    emptyText: "No such command",
};

export function MentionCommandsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md">
            <Mention triggers={[commands]}>
                <Textarea
                    label="Release notes"
                    placeholder="Type / for a block"
                    rows={6}
                />
            </Mention>
        </div>
    );
}
