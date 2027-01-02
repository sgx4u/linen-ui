import {
    BoxIcon,
    CheckIcon,
    CircleAlertIcon,
    FlaskConicalIcon,
    GitBranchIcon,
    GitCommitHorizontalIcon,
    RocketIcon,
    XIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeDiff } from "@/components/ui/code-diff";
import { Loader } from "@/components/ui/loader";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const OUTPUT = [
    {
        text: "Reading your project",
        color: "text-tone-1-light dark:text-tone-1-dark",
    },
    {
        text: "Copying button.tsx",
        color: "text-tone-2-light dark:text-tone-2-dark",
    },
    {
        text: "Adding theme colors",
        color: "text-tone-10-light dark:text-tone-10-dark",
    },
];

const JOBS = [
    { name: "Types", time: "18 s", width: "w-8" },
    { name: "Lint", time: "26 s", width: "w-12" },
    { name: "Tests", time: "54 s", width: "w-24" },
    { name: "Sizes", time: "9 s", width: "w-4" },
];

const LAYERS = [
    {
        name: "ui-cli",
        note: "command",
        color: "bg-tone-10-accent text-tone-10-dark dark:bg-muted-accent",
    },
    {
        name: "ui-components",
        note: "parts",
        color: "bg-tone-9-accent text-tone-9-dark dark:bg-muted-accent",
    },
    {
        name: "ui-react",
        note: "hooks",
        color: "bg-tone-1-accent text-tone-1-dark dark:bg-muted-accent",
    },
    {
        name: "ui-core",
        note: "no framework",
        color: "bg-card text-foreground dark:bg-muted-accent",
    },
];

const VARIANTS = ["primary", "secondary", "success", "danger"] as const;

const VARIANT_FILLS = [
    "bg-primary text-primary-foreground",
    "bg-secondary text-secondary-foreground",
    "bg-success text-success-foreground",
    "bg-danger text-danger-foreground",
];

const NODES = [
    { name: "Heading", height: "h-4", color: "bg-tone-2" },
    { name: "Image", height: "h-12", color: "bg-tone-3" },
    { name: "Button", height: "h-6", color: "bg-tone-10" },
];

const FOLDERS = [
    { name: "input", value: 100, box: "col-span-3 row-span-2" },
    { name: "menu", value: 97, box: "col-span-3" },
    { name: "table", value: 88, box: "col-span-2" },
    { name: "tour", value: 72, box: "col-span-1" },
    { name: "chart", value: 94, box: "col-span-2" },
    { name: "form", value: 100, box: "col-span-2" },
    { name: "tabs", value: 83, box: "col-span-2" },
];

/** Renders the three dots of a window. */
function Dots() {
    return (
        <span className="flex gap-1.5">
            <span className="size-2 rounded-full bg-danger" />
            <span className="size-2 rounded-full bg-warn" />
            <span className="size-2 rounded-full bg-success" />
        </span>
    );
}

/** The color of a folder by how much of it the tests run. */
function coverColor(value: number) {
    if (value >= 94)
        return "bg-tone-4-accent text-tone-4-dark dark:bg-muted-accent";
    if (value >= 82)
        return "bg-tone-6-accent text-tone-6-dark dark:bg-muted-accent";
    return "bg-tone-7-accent text-tone-7-dark dark:bg-muted-accent";
}

/*** Cards about commands, code and keys. */
export const cards = {
    terminalCommand: () => (
        <Tile look="primary" className="gap-2 font-mono text-xs">
            <div className="flex items-center justify-between">
                <Dots />
                <span>terminal</span>
            </div>
            <p className="flex gap-2">
                <span className="text-success-light dark:text-success-dark">
                    $
                </span>
                pnpm dlx linen-ui add button
            </p>
            {OUTPUT.map(({ text, color }) => (
                <p key={text} className="flex items-center gap-2">
                    <CheckIcon className={cn("size-4", color)} />
                    {text}
                </p>
            ))}
            <p className="rounded-md bg-success px-2 py-1 font-semibold text-success-foreground dark:bg-success-accent dark:text-success-dark">
                Done in 2.4 s
            </p>
            <p className="flex items-center gap-2">
                <span className="text-success-light dark:text-success-dark">
                    $
                </span>
                <span className={cn("h-4 w-2 bg-current", MOVES.blink)} />
            </p>
        </Tile>
    ),
    styleChange: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center justify-between border-b p-3">
                <span className="font-semibold">theme.css</span>
                <span className="flex gap-1">
                    <Badge variant="success-light">+1</Badge>
                    <Badge variant="danger-light">-1</Badge>
                </span>
            </div>
            <div className="py-2 font-mono text-xs leading-6 *:flex *:gap-3 *:px-3">
                <p>
                    <span className="w-4 text-muted-foreground">8</span>
                    {".card {"}
                </p>
                <p className="bg-danger-light text-danger-dark">
                    <span className="w-4">9</span>- radius: 4px;
                </p>
                <p className="bg-success-light text-success-dark">
                    <span className="w-4">9</span>+ radius: 16px;
                </p>
                <p>
                    <span className="w-4 text-muted-foreground">10</span>
                    {"}"}
                </p>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t bg-secondary-accent p-3 text-center text-xs dark:bg-muted-accent">
                <span className="rounded-sm border bg-card py-3">Before</span>
                <span className="rounded-2xl border border-primary bg-card py-3 font-semibold">
                    After
                </span>
            </div>
        </Tile>
    ),
    codeReview: () => (
        <Tile className="gap-3 p-3">
            <div className="flex items-center justify-between">
                <p className="font-semibold">Fix the cart total</p>
                <Badge variant="success-light">2 checks passed</Badge>
            </div>
            <CodeDiff
                fileName="cart.ts"
                language="ts"
                controls={false}
                before={`const sum = items
  .map(price)
  .reduce(add, 0);`}
                after={`const sum = items
  .map(lineTotal)
  .reduce(add, 0);`}
            />
            <div className="flex gap-2">
                <Avatar size="sm" label="Nora">
                    <AvatarFallback>NP</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2 rounded-lg border p-2">
                    <p className="text-xs">
                        <span className="font-semibold">Nora</span>
                        <span className="text-muted-foreground">
                            {" "}
                            on line 2
                        </span>
                    </p>
                    <p>Nice catch. Can we round it to cents too?</p>
                    <div className="flex gap-2">
                        <Button size="xs">Apply suggestion</Button>
                        <Button size="xs" variant="outline">
                            Resolve
                        </Button>
                    </div>
                </div>
            </div>
        </Tile>
    ),
    checkResults: () => (
        <Steps count={5} start={4} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <div className="flex h-6 items-center justify-between">
                        <span className="text-lg font-semibold">Checks</span>
                        <Badge
                            variant={
                                step === 4 ? "success-light" : "warn-light"
                            }
                        >
                            {step === 4 ? "All green" : "Running"}
                        </Badge>
                    </div>
                    <div>
                        {JOBS.map(({ name, time, width }, index) => (
                            <div key={name} className="relative flex gap-3">
                                {index < 3 && (
                                    <span className="absolute top-6 bottom-0 left-3 w-0.5 bg-border" />
                                )}
                                <span
                                    className={cn(
                                        "flex size-6 items-center justify-center rounded-full border transition-colors duration-300",
                                        index < step &&
                                            "border-success bg-success text-success-foreground",
                                    )}
                                >
                                    {index === step ? (
                                        <Loader
                                            label="Running"
                                            className="size-4"
                                        />
                                    ) : (
                                        <CheckIcon className="size-4" />
                                    )}
                                </span>
                                <span className="w-12 pb-4 leading-6">
                                    {name}
                                </span>
                                <span className="flex h-6 flex-1 items-center">
                                    <span
                                        className={cn(
                                            "h-2 origin-left rounded-full bg-tone-4 transition-transform duration-500",
                                            width,
                                        )}
                                        style={{
                                            scale: index < step ? "1 1" : "0 1",
                                        }}
                                    />
                                </span>
                                <span className="text-xs leading-6 text-muted-foreground tabular-nums">
                                    {time}
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    testsPassed: () => (
        <Steps count={6} start={5} every={1}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-2xl font-semibold tabular-nums">
                                {[38, 76, 114, 152, 190, 212][step]} of 212
                            </p>
                            <p>tests passed</p>
                        </div>
                        <FlaskConicalIcon className={`size-6 ${MOVES.sway}`} />
                    </div>
                    <div className="grid grid-cols-12 gap-1.5">
                        {Array.from({ length: 48 }, (_, index) => (
                            <span
                                key={index}
                                className={`aspect-square rounded-sm transition-colors duration-300 ${index < (step + 1) * 8 ? "bg-success dark:bg-success-dark" : "bg-muted-dark dark:bg-muted-light"}`}
                            />
                        ))}
                    </div>
                    <p className="flex justify-between text-xs">
                        <span>button.test.tsx</span>
                        <span>{step + 4} s</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    branchStatus: () => (
        <Split ratio="2:1">
            <Tile className="gap-1.5 p-3">
                <svg viewBox="0 0 150 48" className="h-12 w-full" fill="none">
                    <path
                        d="M4 36H146"
                        className="stroke-border"
                        strokeWidth="3"
                    />
                    <path
                        d="M30 36C48 36 44 12 66 12H122"
                        className="stroke-tone-10"
                        strokeWidth="3"
                    />
                    {[8, 30, 100, 142].map((x) => (
                        <circle
                            key={x}
                            cx={x}
                            cy="36"
                            r="5"
                            className="fill-tone-2"
                        />
                    ))}
                    {[70, 96, 122].map((x) => (
                        <circle
                            key={x}
                            cx={x}
                            cy="12"
                            r="5"
                            className="fill-tone-10"
                        />
                    ))}
                </svg>
                <code className="flex items-center gap-1.5 font-mono text-xs">
                    <GitBranchIcon className="size-4" />
                    docs/dark-mode
                </code>
            </Tile>
            <Tile className="items-center justify-center gap-0 border-0 bg-tone-10-accent p-3 text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                <GitCommitHorizontalIcon className="size-6 dark:text-tone-10-dark" />
                <span className="text-2xl font-semibold">3</span>
                <span className="text-xs">ahead</span>
            </Tile>
        </Split>
    ),
    codeEditor: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-end gap-1 border-b bg-secondary-accent px-3 pt-3 font-mono text-xs dark:bg-muted-accent">
                <span className="rounded-t-md border border-b-0 bg-card px-3 py-1.5">
                    page.tsx
                </span>
                <span className="px-3 py-1.5 text-muted-foreground">
                    theme.css
                </span>
            </div>
            <div className="p-3 font-mono text-xs leading-6 whitespace-pre *:flex">
                {[
                    <>
                        <span className="text-tone-10-dark">
                            export function
                        </span>
                        <span className="text-tone-2-dark"> Page</span>() {"{"}
                    </>,
                    <>
                        {"  "}
                        <span className="text-tone-10-dark">return</span> (
                    </>,
                    <>
                        {"    <"}
                        <span className="text-tone-3-dark">Button</span>
                        <span className="text-tone-7-dark"> size</span>=
                        <span className="text-tone-4-dark">&quot;lg&quot;</span>
                        {">"}
                    </>,
                    <>
                        {"      Plant a tree"}
                        <span
                            className={cn(
                                "my-1 h-4 w-0.5 bg-foreground",
                                MOVES.blink,
                            )}
                        />
                    </>,
                    <>
                        {"    </"}
                        <span className="text-tone-3-dark">Button</span>
                        {">"}
                    </>,
                    <>{"  );"}</>,
                    <>{"}"}</>,
                ].map((line, index) => (
                    <p key={index}>
                        <span className="w-6 text-muted-foreground">
                            {index + 1}
                        </span>
                        {line}
                    </p>
                ))}
            </div>
            <div className="flex justify-center border-t bg-tone-3-accent py-4 dark:bg-muted-accent">
                <span className="rounded-lg bg-primary px-6 py-2 font-semibold text-primary-foreground shadow-lg">
                    Plant a tree
                </span>
            </div>
        </Tile>
    ),
    packageLayers: () => (
        <Tile className="border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-center justify-between">
                <TileTitle title="One package" />
                <BoxIcon
                    className={cn("size-6 dark:text-tone-2-dark", MOVES.float)}
                />
            </div>
            <div className="flex flex-col items-center">
                {LAYERS.map(({ name, note, color }, index) => (
                    <div
                        key={name}
                        className={cn(
                            "-mt-1 flex h-12 items-center justify-between rounded-lg border px-3 shadow-lg first:mt-0",
                            ["w-40", "w-48", "w-56", "w-full"][index],
                            color,
                        )}
                    >
                        <span className="font-mono text-xs font-semibold">
                            {name}
                        </span>
                        <span className="text-xs">{note}</span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    jsonPreview: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile className="gap-0 p-3 font-mono text-xs leading-6">
                        <p>{"{"}</p>
                        <p className="ps-2">
                            <span className="text-tone-2-dark">type</span>:{" "}
                            <span className="text-tone-4-dark">page</span>,
                        </p>
                        <p className="ps-2">
                            <span className="text-tone-2-dark">nodes</span>: [
                        </p>
                        {NODES.map(({ name }, index) => (
                            <p
                                key={name}
                                className={cn(
                                    "rounded-sm ps-4 text-tone-10-dark transition-colors duration-300",
                                    index === step && "bg-tone-10-accent",
                                )}
                            >
                                {name},
                            </p>
                        ))}
                        <p className="ps-2">]</p>
                        <p>{"}"}</p>
                    </Tile>
                    <Tile className="justify-center gap-2 bg-secondary-accent p-3 dark:bg-card">
                        {NODES.map(({ name, height, color }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "rounded-md transition-transform duration-300",
                                    height,
                                    color,
                                    index === step && "scale-110",
                                )}
                            />
                        ))}
                        <span className="text-center text-xs">Preview</span>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    typeHints: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <div className="flex h-12 items-center justify-center rounded-lg bg-secondary-accent dark:bg-muted-accent">
                        <span
                            className={cn(
                                "w-24 rounded-md py-1.5 text-center font-semibold transition-colors duration-300",
                                VARIANT_FILLS[step],
                            )}
                        >
                            Button
                        </span>
                    </div>
                    <p className="font-mono text-xs">
                        {"<Button variant="}
                        <span className="text-tone-4-dark">&quot;|&quot;</span>
                        {" />"}
                    </p>
                    <ul className="rounded-lg border p-1 font-mono text-xs shadow-lg">
                        {VARIANTS.map((name, index) => (
                            <li
                                key={name}
                                className={cn(
                                    "flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors duration-300",
                                    index === step &&
                                        "bg-tone-2-accent text-tone-2-dark",
                                )}
                            >
                                <span
                                    className={cn(
                                        "size-3 rounded-full",
                                        VARIANT_FILLS[index],
                                    )}
                                />
                                {name}
                                <span
                                    className={cn(
                                        "ms-auto",
                                        index === step ? "" : "opacity-0",
                                    )}
                                >
                                    enter
                                </span>
                            </li>
                        ))}
                    </ul>
                </Tile>
            )}
        </Steps>
    ),
    typeError: () => (
        <Tile className="border-0 bg-tone-8-accent text-tone-8-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-center gap-3">
                <CircleAlertIcon
                    className={cn("size-8 dark:text-tone-8-dark", MOVES.beat)}
                />
                <TileTitle title="1 type error" />
            </div>
            <div className="rounded-lg bg-card p-3 font-mono text-xs leading-6 whitespace-pre text-foreground dark:bg-muted-accent">
                <p>{'<Badge size="huge" />'}</p>
                <p className="font-semibold text-danger-dark">
                    {"       ^^^^ ^^^^^^"}
                </p>
            </div>
            <p className="text-xs">
                &quot;huge&quot; is not a size. Try &quot;lg&quot;.
            </p>
        </Tile>
    ),
    testCoverage: () => (
        <Tile>
            <div className="flex items-end justify-between">
                <TileTitle title="Coverage" text="by folder" />
                <span className="text-4xl font-semibold tabular-nums">94%</span>
            </div>
            <div className="grid auto-rows-[3.5rem] grid-cols-6 gap-1">
                {FOLDERS.map(({ name, value, box }) => (
                    <div
                        key={name}
                        className={cn(
                            "flex flex-col justify-end rounded-md p-1.5 text-xs leading-4",
                            box,
                            coverColor(value),
                        )}
                    >
                        <span className="font-semibold">{value}</span>
                        <span>{name}</span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    startProject: () => (
        <Tile className="gap-0 p-0">
            <Picture number={112} isMoving className="h-40" />
            <div className="flex flex-col gap-3 p-4">
                <TileTitle
                    title="Build your page"
                    text="Start the dev server"
                />
                <p className="flex items-center gap-2 rounded-lg bg-primary p-3 font-mono text-xs text-primary-foreground dark:bg-muted-accent dark:text-foreground">
                    <RocketIcon className={cn("size-4", MOVES.nudge)} />
                    pnpm dev
                    <span className="ms-auto">ready</span>
                </p>
            </div>
        </Tile>
    ),
    devServer: () => (
        <Tile className="flex-row items-center border-0 bg-tone-4-accent text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
            <span className="relative flex size-12 items-center justify-center rounded-full bg-card dark:bg-muted-accent">
                <span
                    className={cn("size-4 rounded-full bg-success", MOVES.beat)}
                />
            </span>
            <div>
                <p className="font-mono font-semibold">localhost:10000</p>
                <p className="text-xs">Ready in 640 ms</p>
                <span className="mt-1.5 flex gap-0.5">
                    {[
                        "h-2",
                        "h-3",
                        "h-2",
                        "h-4",
                        "h-3",
                        "h-6",
                        "h-3",
                        "h-4",
                    ].map((height, index) => (
                        <span key={index} className="flex h-6 items-end">
                            <span
                                className={cn(
                                    "w-3 rounded-sm bg-tone-4",
                                    height,
                                )}
                            />
                        </span>
                    ))}
                </span>
            </div>
        </Tile>
    ),
    lintReport: () => (
        <Split ratio="1:1:1">
            <Tile className="items-center gap-1.5 p-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-success text-success-foreground">
                    <CheckIcon className="size-5" />
                </span>
                <span className="text-xs">Lint</span>
                <span className="h-1 w-full rounded-full bg-success" />
            </Tile>
            <Tile className="items-center gap-1.5 border-0 bg-tone-6-accent p-3 text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                <span className="flex size-8 items-center justify-center rounded-full bg-card text-lg font-semibold dark:bg-muted-accent">
                    2
                </span>
                <span className="text-xs">Warns</span>
                <span className="flex w-full gap-1">
                    <span className="h-1 flex-1 rounded-full bg-tone-6" />
                    <span className="h-1 flex-1 rounded-full bg-tone-6" />
                </span>
            </Tile>
            <Tile look="primary" className="items-center gap-1.5 p-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-danger text-danger-foreground">
                    <XIcon className="size-5" />
                </span>
                <span className="text-xs">0 bugs</span>
                <FlaskConicalIcon className={cn("size-4", MOVES.sway)} />
            </Tile>
        </Split>
    ),
};
