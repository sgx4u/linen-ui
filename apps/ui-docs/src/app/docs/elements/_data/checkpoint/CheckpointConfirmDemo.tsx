"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkpoint } from "@/components/ui/checkpoint";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";

export function CheckpointConfirmDemo(): JSX.Element {
    const [isRestored, setIsRestored] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-col gap-4">
            <Checkpoint
                label="Before the update"
                confirm
                question="The 2 messages after this point are removed."
                current={isRestored}
                onRestore={() => setIsRestored(true)}
            />
            {isRestored ? (
                <Button
                    variant="outline"
                    size="sm"
                    className="self-center"
                    onClick={() => setIsRestored(false)}
                >
                    Bring the messages back
                </Button>
            ) : (
                <>
                    <Message align="end">
                        <MessageBody>
                            <MessageContent>
                                {"Update linen-ui to v1.0.0."}
                            </MessageContent>
                        </MessageBody>
                    </Message>
                    <Message>
                        <MessageBody>
                            <MessageContent variant="ghost" className="py-0">
                                {
                                    "Updated. The files you changed are as you left them."
                                }
                            </MessageContent>
                        </MessageBody>
                    </Message>
                </>
            )}
        </div>
    );
}
