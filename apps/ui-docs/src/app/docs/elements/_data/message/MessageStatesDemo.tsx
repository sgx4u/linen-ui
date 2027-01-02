"use client";

import { type JSX, useEffect, useState } from "react";
import { CheckIcon, CircleAlertIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
} from "@/components/ui/message";

export function MessageStatesDemo(): JSX.Element {
    const [state, setState] = useState<"failed" | "sending" | "sent">("failed");

    // Stands in for the request that sends the message.
    useEffect(() => {
        if (state !== "sending") return undefined;
        const timer = setTimeout(() => setState("sent"), 1500);

        return () => clearTimeout(timer);
    }, [state]);

    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <Message align="end">
                <MessageBody>
                    <MessageContent
                        className={state === "sending" ? "opacity-60" : ""}
                    >
                        I moved the release notes to their own page.
                    </MessageContent>
                    <MessageFooter role="status" className="gap-1.5">
                        {state === "failed" && (
                            <>
                                <CircleAlertIcon
                                    aria-hidden="true"
                                    className="size-3.5 text-danger-dark"
                                />
                                Not sent
                                <Button
                                    size="xs"
                                    variant="outline"
                                    onClick={() => setState("sending")}
                                >
                                    Try again
                                </Button>
                            </>
                        )}
                        {state === "sending" && "Sending..."}
                        {state === "sent" && (
                            <>
                                <CheckIcon
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                                Sent
                            </>
                        )}
                    </MessageFooter>
                </MessageBody>
            </Message>
            <Message>
                <MessageAvatar>
                    <AvatarModule
                        name="Code Reviewer"
                        src={IMAGES.USER[4]}
                        size="sm"
                    />
                </MessageAvatar>
                <MessageBody>
                    <MessageContent
                        variant="tinted"
                        className="flex h-9 items-center"
                    >
                        <Loader
                            variant="dots"
                            label="Code Reviewer is writing"
                            className="size-5"
                        />
                    </MessageContent>
                </MessageBody>
            </Message>
        </div>
    );
}
