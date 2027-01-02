import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";
import {
    Message,
    MessageBody,
    MessageContent,
    MessageCopy,
    MessageFooter,
} from "@/components/ui/message";

const POINTS = [
    {
        name: "Dialog",
        text: "opens in the center of the page. Use it for a question or a short form.",
        source: {
            url: "https://linen-ui.com/docs/elements/dialog",
            title: "Dialog",
            description: "The sizes, the variants and a dialog that opens inside a section.",
        },
    },
    {
        name: "Drawer",
        text: "slides in from an edge. Use it for filters, a menu or details on a phone.",
        source: {
            url: "https://linen-ui.com/docs/elements/drawer",
            title: "Drawer",
            description: "The four sides, the snap points and a drawer that leaves the page usable.",
        },
    },
] as const;

export function InlineCitationReplyDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <Message align="end">
                <MessageBody>
                    <MessageContent>
                        Should I use a Dialog or a Drawer?
                    </MessageContent>
                </MessageBody>
            </Message>
            <Message>
                <MessageBody>
                    <MessageContent
                        variant="ghost"
                        className="flex max-w-none flex-col gap-3 py-0 whitespace-normal"
                    >
                        <p>Both, for different jobs:</p>
                        <ul className="flex list-disc flex-col gap-2 ps-5">
                            {POINTS.map(({ name, text, source }) => (
                                <li key={name}>
                                    <strong className="font-semibold">
                                        {name}
                                    </strong>{" "}
                                    {text} <InlineCitation sources={[source]} />
                                </li>
                            ))}
                        </ul>
                        <p>
                            They work well together: a Dialog on a large screen,
                            and a Drawer on a phone.{" "}
                            <InlineCitation
                                label="2 sources"
                                sources={POINTS.map(({ source }) => source)}
                            />
                        </p>
                    </MessageContent>
                    <MessageFooter className="-ms-1.5">
                        <MessageCopy
                            text={POINTS.map(
                                ({ name, text }) => `${name} ${text}`,
                            ).join("\n")}
                        />
                    </MessageFooter>
                </MessageBody>
            </Message>
        </div>
    );
}
