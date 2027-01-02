import type { JSX } from "react";

import { Message, MessageBody, MessageContent } from "@/components/ui/message";

const VARIANTS = [
    { variant: "primary", text: "Primary, for your own messages" },
    { variant: "secondary", text: "Secondary, for a second voice" },
    { variant: "muted", text: "Muted, for the other person" },
    { variant: "tinted", text: "Tinted, a lighter wash" },
    { variant: "outline", text: "Outline, only a border" },
    { variant: "danger", text: "Danger, for something that went wrong" },
    { variant: "ghost", text: "Ghost, no bubble, for a long answer" },
] as const;

export function MessageVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            {VARIANTS.map(({ variant, text }) => (
                <Message key={variant}>
                    <MessageBody>
                        <MessageContent variant={variant}>
                            {text}
                        </MessageContent>
                    </MessageBody>
                </Message>
            ))}
        </div>
    );
}
