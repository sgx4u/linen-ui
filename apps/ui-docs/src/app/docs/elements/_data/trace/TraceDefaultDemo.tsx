"use client";

import { type JSX, type ReactNode, useEffect, useState } from "react";
import {
    BookOpenIcon,
    FilePenIcon,
    FileSearchIcon,
    ImageIcon,
    RotateCwIcon,
    TerminalIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    Trace,
    TraceContent,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceLink,
    TraceTitle,
    TraceTrigger,
} from "@/components/ui/trace";
import { URLS } from "@/constants/url.constant";

type StepType = {
    readonly pending: string;
    readonly running: string;
    readonly done: string;
    readonly icon: ReactNode;
    /** How long the step takes, in milliseconds. */
    readonly time: number;
    readonly description?: string;
    readonly href?: string;
    readonly content?: ReactNode;
    /** Whether it stays open when it is done. */
    readonly staysOpen?: boolean;
};

const FILES = ["app/page.tsx", "app/globals.css", "components/hero.tsx"];

const PICTURES = [
    { id: 119, alt: "A small blue hydrangea", isChosen: false },
    { id: 145, alt: "Pink and white petals on a branch", isChosen: true },
    { id: 78, alt: "A blue ribbon that folds like a wave", isChosen: false },
];

const CHANGES = [
    { sign: "−", code: "<h1>Linen UI</h1>" },
    { sign: "+", code: '<Image src="/145.webp" />' },
    { sign: "+", code: '<Text as="h1">Linen UI</Text>' },
];

const STEPS: readonly StepType[] = [
    {
        pending: "Read the page",
        running: "Reading the page",
        done: `Read ${FILES.length} files`,
        icon: <FileSearchIcon />,
        time: 1400,
        content: (
            <ul className="flex flex-col gap-2 font-mono text-xs">
                {FILES.map((file) => (
                    <li key={file}>{file}</li>
                ))}
            </ul>
        ),
    },
    {
        pending: "Open the Image docs",
        running: "Opening the Image docs",
        done: "Read the Image docs",
        icon: <BookOpenIcon />,
        time: 900,
        href: "/docs/elements/image",
    },
    {
        pending: "Choose a picture",
        running: "Choosing a picture",
        done: "Chose a picture",
        icon: <ImageIcon />,
        time: 2000,
        staysOpen: true,
        content: (
            <ul className="grid grid-cols-3 gap-4">
                {PICTURES.map(({ id, alt, isChosen }) => (
                    <li key={id}>
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                            alt={isChosen ? `${alt}, chosen` : alt}
                            className={cn(
                                "aspect-video w-full rounded-md object-cover transition-opacity",
                                isChosen
                                    ? "outline-offset-2 outline-primary in-data-[status=done]:outline-2"
                                    : "in-data-[status=done]:opacity-50",
                            )}
                        />
                    </li>
                ))}
            </ul>
        ),
    },
    {
        pending: "Edit hero.tsx",
        running: "Editing hero.tsx",
        done: "Edited hero.tsx",
        icon: <FilePenIcon />,
        time: 1800,
        description: "+2 −1",
        staysOpen: true,
        content: (
            <ul className="overflow-hidden rounded-md font-mono text-xs">
                {CHANGES.map(({ sign, code }) => (
                    <li
                        key={code}
                        className={cn(
                            "flex gap-2 px-2 py-1 text-foreground",
                            sign === "+"
                                ? "bg-success-accent"
                                : "bg-danger-accent",
                        )}
                    >
                        <span>{sign}</span>
                        <code className="min-w-0 break-words">{code}</code>
                    </li>
                ))}
            </ul>
        ),
    },
    {
        pending: "Check the types",
        running: "Checking the types",
        done: "Checked the types",
        icon: <TerminalIcon />,
        time: 1600,
        content: (
            <div className="font-mono text-xs">
                <p>$ pnpm typecheck</p>
                <p className="text-foreground">No errors found.</p>
            </div>
        ),
    },
];

function TraceStep({
    step,
    status,
}: {
    readonly step: StepType;
    readonly status: "done" | "running" | "pending";
}): JSX.Element {
    const isDone = status === "done";
    const words = (
        <>
            <TraceIcon>
                {status === "running" ? undefined : step.icon}
            </TraceIcon>
            <TraceTitle>{step[status]}</TraceTitle>
            {isDone && (
                <TraceDescription>
                    {step.description ?? `${step.time / 1000}s`}
                </TraceDescription>
            )}
        </>
    );

    return (
        <TraceItem
            status={status}
            openWhileRunning
            defaultOpen={isDone && step.staysOpen}
        >
            {status === "pending" || (!isDone && step.href) ? (
                <TraceLine>{words}</TraceLine>
            ) : step.href ? (
                <TraceLink href={step.href} target="_blank">
                    {words}
                </TraceLink>
            ) : (
                <>
                    <TraceTrigger>{words}</TraceTrigger>
                    <TraceContent>{step.content}</TraceContent>
                </>
            )}
        </TraceItem>
    );
}

export function TraceDefaultDemo(): JSX.Element {
    const [run, setRun] = useState(0);
    const [current, setCurrent] = useState(STEPS.length);
    const isRunning = current < STEPS.length;

    useEffect(() => {
        const step = STEPS[current];
        if (!step) return;
        const timer = setTimeout(() => {
            setCurrent(current + 1);
        }, step.time);
        return () => {
            clearTimeout(timer);
        };
    }, [current, run]);

    return (
        <div className="flex min-h-86 w-full max-w-md flex-col gap-3 mobile:min-h-94">
            <Trace key={run} aria-label="Add a picture to the home page">
                {STEPS.map((step, index) => (
                    <TraceStep
                        key={step.done}
                        step={step}
                        status={
                            index < current
                                ? "done"
                                : index === current
                                  ? "running"
                                  : "pending"
                        }
                    />
                ))}
            </Trace>
            <Button
                variant="outline"
                size="sm"
                className="ms-2 self-start"
                onClick={() => {
                    setRun(run + 1);
                    setCurrent(0);
                }}
            >
                <RotateCwIcon aria-hidden="true" />
                {isRunning ? "Start over" : "Run again"}
            </Button>
        </div>
    );
}
