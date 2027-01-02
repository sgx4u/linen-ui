"use client";

import { type JSX, useEffect, useState } from "react";
import { RotateCcwIcon, WrenchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Trace,
    TraceContent,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceTitle,
    TraceTrigger,
} from "@/components/ui/trace";

const LINKS = {
    error: {
        title: "Found a broken link",
        text: "There is no page at /docs/themes. The right one is /docs/theme.",
    },
    running: {
        title: "Checking the links again",
        text: "The link leads to /docs/theme now. Looking at the others.",
    },
    done: {
        title: "Checked the links",
        text: "The link is fixed, and every other link leads to a page.",
    },
} as const;

export function TraceStatusDemo(): JSX.Element {
    const [links, setLinks] = useState<keyof typeof LINKS>("error");
    const isDone = links === "done";

    useEffect(() => {
        if (links !== "running") return;
        const timer = setTimeout(() => {
            setLinks("done");
        }, 2000);
        return () => {
            clearTimeout(timer);
        };
    }, [links]);

    return (
        <Trace className="max-w-md">
            <TraceItem status="done">
                <TraceLine>
                    <TraceIcon />
                    <TraceTitle>Built the pages</TraceTitle>
                    <TraceDescription>Done</TraceDescription>
                </TraceLine>
            </TraceItem>
            <TraceItem status="running">
                <TraceLine>
                    <TraceIcon />
                    <TraceTitle>Uploading the pictures</TraceTitle>
                    <TraceDescription>18 of 25</TraceDescription>
                </TraceLine>
            </TraceItem>
            <TraceItem status={links} defaultOpen>
                <TraceTrigger>
                    <TraceIcon />
                    <TraceTitle>{LINKS[links].title}</TraceTitle>
                </TraceTrigger>
                <TraceContent>
                    <p className="min-h-10">{LINKS[links].text}</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        disabled={links === "running"}
                        focusableWhenDisabled
                        onClick={() => {
                            setLinks(isDone ? "error" : "running");
                        }}
                    >
                        {isDone ? (
                            <RotateCcwIcon aria-hidden="true" />
                        ) : (
                            <WrenchIcon aria-hidden="true" />
                        )}
                        {isDone ? "Start over" : "Fix and check again"}
                    </Button>
                </TraceContent>
            </TraceItem>
            <TraceItem status="pending">
                <TraceLine>
                    <TraceIcon />
                    <TraceTitle>Publish the website</TraceTitle>
                    <TraceDescription>Waiting</TraceDescription>
                </TraceLine>
            </TraceItem>
        </Trace>
    );
}
