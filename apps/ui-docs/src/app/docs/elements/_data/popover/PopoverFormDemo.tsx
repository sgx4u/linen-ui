"use client";

import { type JSX, useState } from "react";
import { CircleCheckIcon, MessageSquareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

export function PopoverFormDemo(): JSX.Element {
    const [text, setText] = useState("");
    const [isSent, setIsSent] = useState(false);

    return (
        <Popover
            onOpenChange={(open) => {
                if (open) setIsSent(false);
            }}
        >
            <PopoverTrigger variant="outline">
                <MessageSquareIcon aria-hidden="true" />
                Feedback
            </PopoverTrigger>
            <PopoverContent className="w-80">
                {isSent ? (
                    <div
                        role="status"
                        className="flex flex-col items-center py-3 text-center"
                    >
                        <CircleCheckIcon
                            aria-hidden="true"
                            className="mb-1.5 size-8 text-success-dark"
                        />
                        <PopoverTitle>Thank you!</PopoverTitle>
                        <PopoverDescription>
                            Your words help us to make the docs better.
                        </PopoverDescription>
                        <PopoverClose
                            autoFocus
                            size="sm"
                            variant="outline"
                            className="mbs-3"
                        >
                            Close
                        </PopoverClose>
                    </div>
                ) : (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            setText("");
                            setIsSent(true);
                        }}
                    >
                        <PopoverTitle>What is missing here?</PopoverTitle>
                        <PopoverDescription>
                            Tell us about this page of the docs.
                        </PopoverDescription>
                        <Textarea
                            required
                            aria-label="Your feedback"
                            placeholder="I was looking for..."
                            rows={3}
                            className="mbs-3"
                            value={text}
                            onChange={(event) => setText(event.target.value)}
                        />
                        <div className="mbs-3 flex justify-end">
                            <Button
                                type="submit"
                                size="sm"
                                disabled={text.trim() === ""}
                            >
                                Send
                            </Button>
                        </div>
                    </form>
                )}
            </PopoverContent>
        </Popover>
    );
}
