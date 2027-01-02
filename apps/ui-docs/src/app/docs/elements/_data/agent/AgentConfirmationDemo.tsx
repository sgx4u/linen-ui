"use client";

import { useState, type JSX } from "react";

import { Agent, AgentConfirmation, AgentTool } from "@/components/ui/agent";
import { Button } from "@/components/ui/button";

export function AgentConfirmationDemo(): JSX.Element {
    const [answer, setAnswer] = useState<"approved" | "denied">();

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <Agent>
                <AgentTool title="Found 3 unused components" />
                <AgentConfirmation
                    title="Remove 3 components?"
                    description="Slider, Sheet and Tour are unused. Your edits to them are lost."
                    danger
                    answer={answer}
                    onAnswer={(isApproved) => {
                        setAnswer(isApproved ? "approved" : "denied");
                    }}
                />
            </Agent>
            {answer !== undefined && (
                <Button
                    variant="outline"
                    size="sm"
                    className="self-start"
                    onClick={() => {
                        setAnswer(undefined);
                    }}
                >
                    Ask again
                </Button>
            )}
        </div>
    );
}
