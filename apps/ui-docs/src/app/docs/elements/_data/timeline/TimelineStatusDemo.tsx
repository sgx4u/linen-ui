"use client";

import { ArrowRightIcon, RotateCcwIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

const STEPS = [
    {
        title: "Set the version",
        waiting: "The number goes up for this release.",
        done: "The new number is saved.",
    },
    {
        title: "Write the changelog",
        waiting: "Every change needs one line.",
        done: "Every change has its line.",
    },
    {
        title: "Run the checks",
        waiting: "Types, lint and tests run together.",
        done: "Types, lint and tests passed.",
    },
    {
        title: "Publish",
        waiting: "The package goes out last.",
        done: "The release is out.",
    },
];

/** The step that fails the first time. */
const FAILS = 1;

export function TimelineStatusDemo(): JSX.Element {
    const [step, setStep] = useState(FAILS);
    const [failed, setFailed] = useState(true);
    const finished = step === STEPS.length;

    /** Says where one step of the release stands. */
    function statusOf(
        index: number,
    ): "completed" | "failed" | "active" | "pending" {
        if (index < step) return "completed";
        if (index > step) return "pending";

        return failed ? "failed" : "active";
    }

    /** Fixes the failed step, starts again, or goes on to the next step. */
    function next(): void {
        if (failed) {
            setFailed(false);
        } else if (finished) {
            setStep(0);
        } else if (step === FAILS - 1) {
            setStep(FAILS);
            setFailed(true);
        } else {
            setStep(step + 1);
        }
    }

    return (
        <div className="mx-auto grid w-full max-w-sm gap-6">
            <Timeline aria-label="Release" variant="content">
                {STEPS.map(({ title, waiting, done }, index) => {
                    const status = statusOf(index);

                    return (
                        <TimelineItem key={title} status={status}>
                            <TimelineStep />
                            <TimelineConnector />
                            <TimelineContent>
                                <p className="font-semibold">{title}</p>
                                <p
                                    className={
                                        status === "failed"
                                            ? "text-sm text-danger-dark"
                                            : "text-sm text-muted-foreground"
                                    }
                                >
                                    {status === "failed"
                                        ? "One change has no line yet."
                                        : status === "completed"
                                          ? done
                                          : waiting}
                                </p>
                            </TimelineContent>
                        </TimelineItem>
                    );
                })}
            </Timeline>
            <Button variant="outline" onClick={next}>
                {failed || finished ? (
                    <RotateCcwIcon aria-hidden="true" />
                ) : (
                    <ArrowRightIcon aria-hidden="true" />
                )}
                {failed ? "Try again" : finished ? "Start over" : "Next step"}
            </Button>
        </div>
    );
}
