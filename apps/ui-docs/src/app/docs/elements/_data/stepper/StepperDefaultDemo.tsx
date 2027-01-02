"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    DownloadIcon,
    FileCode2Icon,
    LayoutGridIcon,
    PlusIcon,
    RotateCcwIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import {
    Step,
    StepContent,
    StepDescription,
    StepIndicator,
    Stepper,
    StepRail,
    StepSeparator,
    StepTitle,
} from "@/components/ui/stepper";

const steps = [
    {
        title: "Set up",
        text: "Prepare the project",
        icon: DownloadIcon,
        heading: "Set up your project",
        picture: 51,
        alt: "A small sprout on a mossy slope",
    },
    {
        title: "Add",
        text: "Choose components",
        icon: LayoutGridIcon,
        heading: "Choose your components",
        picture: 85,
        alt: "White columns and balls in a white room",
    },
    {
        title: "Use",
        text: "Import them in a page",
        icon: FileCode2Icon,
        heading: "Use them in a page",
        picture: 111,
        alt: "An almost closed laptop with a bright screen",
    },
];

const done = {
    heading: "Your first page is ready",
    picture: 27,
    alt: "A green bud about to open",
};

const setupItems = [
    "Installs linen-ui",
    "Copies the theme into your stylesheet",
    "Writes linen.config.json",
];

const components = ["Button", "Card", "Dialog", "Tabs", "Tooltip", "Select"];

function Code({ lines }: { lines: string[] }): JSX.Element {
    return (
        <code className="flex flex-col gap-1 rounded-md bg-muted-accent p-3 font-mono text-xs wrap-anywhere">
            {lines.map((line) => (
                <span key={line}>{line}</span>
            ))}
        </code>
    );
}

export function StepperDefaultDemo(): JSX.Element {
    const [step, setStep] = useState(0);
    const [picked, setPicked] = useState(["Button", "Card"]);

    const finished = step === steps.length;
    const { heading, picture, alt } = steps[step] ?? done;

    function toggle(name: string): void {
        // Kept in the order of the list, so the command reads the same.
        setPicked((current) =>
            components.filter((item) =>
                item === name
                    ? !current.includes(item)
                    : current.includes(item),
            ),
        );
    }

    return (
        <div className="flex w-full max-w-3xl flex-col gap-3">
            <Stepper value={step}>
                {steps.map(({ title, text, icon: Icon }, index) => (
                    <Step key={title}>
                        <StepRail>
                            <StepIndicator className="size-10">
                                {index < step ? (
                                    <CheckIcon className="size-5" />
                                ) : (
                                    <Icon className="size-5" />
                                )}
                            </StepIndicator>
                            <StepSeparator />
                        </StepRail>
                        <StepContent>
                            <StepTitle>{title}</StepTitle>
                            <StepDescription className="hidden tablet:block">
                                {text}
                            </StepDescription>
                        </StepContent>
                    </Step>
                ))}
            </Stepper>

            <div className="flex flex-col gap-3 rounded-xl border p-2 tablet:min-h-80 tablet:flex-row">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                    alt={alt}
                    className="h-36 w-full rounded-md object-cover tablet:h-auto tablet:w-2/5"
                />

                <div className="flex min-h-80 min-w-0 flex-1 flex-col gap-3 p-2 tablet:min-h-0">
                    <div
                        className="flex flex-1 flex-col gap-3"
                        aria-live="polite"
                    >
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {finished
                                    ? "All done"
                                    : `Step ${step + 1} of ${steps.length}`}
                            </p>
                            <h3 className="text-lg leading-6 font-semibold">
                                {heading}
                            </h3>
                        </div>

                        {step === 0 && (
                            <>
                                <Code
                                    lines={["pnpm dlx linen-ui@latest init"]}
                                />
                                <ul className="flex flex-col gap-2 text-sm">
                                    {setupItems.map((item) => (
                                        <li key={item} className="flex gap-1.5">
                                            <CheckIcon
                                                className="mt-0.5 size-4 shrink-0 text-success-dark"
                                                aria-hidden="true"
                                            />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <div
                                    role="group"
                                    aria-label="Components to add"
                                    className="flex flex-wrap gap-2"
                                >
                                    {components.map((name) => {
                                        const on = picked.includes(name);
                                        const Mark = on ? CheckIcon : PlusIcon;

                                        return (
                                            <Button
                                                key={name}
                                                size="sm"
                                                variant="outline"
                                                aria-pressed={on}
                                                className={cn(
                                                    on &&
                                                        "border-primary bg-muted-accent",
                                                )}
                                                onClick={() => toggle(name)}
                                            >
                                                <Mark aria-hidden="true" />
                                                {name}
                                            </Button>
                                        );
                                    })}
                                </div>
                                <Code
                                    lines={[
                                        picked.length > 0
                                            ? `pnpm dlx linen-ui@latest add ${picked.join(" ").toLowerCase()}`
                                            : "Pick at least one component",
                                    ]}
                                />
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <p className="text-sm text-muted-foreground">
                                    The code is now in your project, so you can
                                    import it and change it.
                                </p>
                                <Code
                                    lines={picked.map(
                                        (name) =>
                                            `import { ${name} } from "@/components/ui/${name.toLowerCase()}";`,
                                    )}
                                />
                            </>
                        )}

                        {finished && (
                            <>
                                <p className="text-sm text-muted-foreground">
                                    You set up the project and added{" "}
                                    {picked.join(", ")}
                                    . Here is where to go next.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button asChild size="sm" variant="outline">
                                        <Link href="/docs/components">
                                            All components
                                        </Link>
                                    </Button>
                                    <Button asChild size="sm" variant="outline">
                                        <Link href="/docs/styling">
                                            Change the theme
                                        </Link>
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex justify-between gap-2">
                        <Button
                            variant="outline"
                            disabled={step === 0}
                            focusableWhenDisabled
                            onClick={() => setStep(step - 1)}
                        >
                            <ArrowLeftIcon aria-hidden="true" />
                            Back
                        </Button>
                        <Button
                            disabled={step === 1 && picked.length === 0}
                            focusableWhenDisabled
                            onClick={() => setStep(finished ? 0 : step + 1)}
                        >
                            {finished
                                ? "Start again"
                                : step === steps.length - 1
                                  ? "Finish"
                                  : "Next"}
                            {finished ? (
                                <RotateCcwIcon aria-hidden="true" />
                            ) : (
                                <ArrowRightIcon aria-hidden="true" />
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
