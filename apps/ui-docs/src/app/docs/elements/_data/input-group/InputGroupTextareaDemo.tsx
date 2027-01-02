"use client";

import { type JSX, useState } from "react";
import { MessageSquareIcon, SendIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import { toasts } from "@/components/ui/toast";

const LIMIT = 280;

export function InputGroupTextareaDemo(): JSX.Element {
    const [comment, setComment] = useState("");
    const isTooLong = comment.length > LIMIT;

    return (
        <InputGroup
            state={isTooLong ? "danger" : "none"}
            className="w-full max-w-md"
        >
            <InputGroupAddon place="top" className="border-b pb-2">
                <MessageSquareIcon className="size-4" aria-hidden="true" />
                Comment for the Docs Writer
            </InputGroupAddon>
            <InputGroupTextarea
                name="input-group-comment"
                aria-label="Comment for the Docs Writer"
                aria-invalid={isTooLong || undefined}
                placeholder="The second step needs a picture."
                rows={4}
                resize="none"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
            />
            <InputGroupAddon
                place="bottom"
                className="justify-between border-t pt-2"
            >
                <span
                    className={cn(
                        "tabular-nums",
                        isTooLong && "text-danger-dark",
                    )}
                >
                    {comment.length} / {LIMIT}
                </span>
                <Button
                    size="xs"
                    focusableWhenDisabled
                    disabled={comment.trim() === "" || isTooLong}
                    onClick={() => {
                        toasts.add({
                            title: "Comment ready to send",
                            status: "success",
                        });
                        setComment("");
                    }}
                >
                    Send
                    <SendIcon aria-hidden="true" />
                </Button>
            </InputGroupAddon>
        </InputGroup>
    );
}
