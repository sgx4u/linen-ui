import type { JSX } from "react";

import {
    ArrowUpIcon,
    AtSignIcon,
    BoldIcon,
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CodeIcon,
    FileTextIcon,
    GlobeIcon,
    ItalicIcon,
    LinkIcon,
    ListIcon,
    LockIcon,
    PaperclipIcon,
    PencilIcon,
    RotateCwIcon,
    SearchIcon,
    ShieldCheckIcon,
    SparklesIcon,
    XIcon,
} from "lucide-react";

import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import { InputOtp } from "@/components/ui/input-otp";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Loader } from "@/components/ui/loader";
import { MaskInput } from "@/components/ui/mask-input";
import { NumberInput } from "@/components/ui/number-input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Progress } from "@/components/ui/progress";
import { TagsInput } from "@/components/ui/tags-input";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const COUNTRIES = [
    { code: "IN", name: "India", dial: "+91" },
    { code: "ID", name: "Indonesia", dial: "+62" },
    { code: "IE", name: "Ireland", dial: "+353" },
    { code: "IS", name: "Iceland", dial: "+354" },
];

const PEOPLE = [
    {
        short: "TD",
        name: "Theme Designer",
        tone: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        short: "TW",
        name: "Test Writer",
        tone: "bg-tone-3-accent text-tone-3-dark",
    },
    {
        short: "TR",
        name: "Token Reviewer",
        tone: "bg-tone-7-accent text-tone-7-dark",
    },
];

const SUGGESTIONS = [
    { rest: "rk mode", pages: "8 pages" },
    { rest: "te picker", pages: "5 pages" },
    { rest: "ta table", pages: "3 pages" },
];

const SCALES = [100, 120, 80];

const DATES = [
    { text: "18/03/2027", day: "18", month: "March" },
    { text: "02/04/2027", day: "02", month: "April" },
    { text: "25/05/2027", day: "25", month: "May" },
];

const CODES = ["", "48", "4829", "482913"];

const COMMANDS = ["ui add ", "ui add dia", "ui add dialog", "ui add dialog"];

/** Renders the blinking line where the next letter goes. */
function Caret(): JSX.Element {
    return (
        <span className={`inline-block h-4 w-0.5 bg-primary ${MOVES.blink}`} />
    );
}

/*** Cards about inputs. */
export const cards = {
    browserAddress: () => (
        <Steps count={3} every={2} start={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-1.5 border-b bg-secondary-accent p-2 dark:bg-muted-accent">
                        <ChevronLeftIcon className="size-4" />
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                        <InputGroup size="sm" className="flex-1 rounded-full">
                            <InputGroupAddon>
                                {step === 2 ? (
                                    <LockIcon className="size-4 text-success-dark" />
                                ) : (
                                    <GlobeIcon className="size-4" />
                                )}
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label="Address"
                                value="docs.example.dev"
                                readOnly
                            />
                            <InputGroupAddon place="end">
                                {step === 2 ? (
                                    <CheckIcon className="size-4 text-success-dark" />
                                ) : (
                                    <Loader />
                                )}
                            </InputGroupAddon>
                        </InputGroup>
                        <RotateCwIcon className="size-4" />
                    </div>
                    <div className="flex items-center gap-3 p-3">
                        <div className="flex-1 space-y-1.5">
                            <span className="block h-2.5 w-3/4 rounded-full bg-primary" />
                            <span className="block h-1.5 rounded-full bg-muted-accent" />
                            <span className="block h-1.5 w-2/3 rounded-full bg-muted-accent" />
                        </div>
                        <span className="h-10 w-16 rounded-md bg-tone-2-accent" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    siteSettings: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="border-b p-4">
                        <TileTitle title="Site settings" text="General" />
                    </div>
                    <div className="space-y-3 p-4">
                        <div className="space-y-1">
                            <p className="font-medium">Address</p>
                            <InputGroup>
                                <InputGroupAddon>https://</InputGroupAddon>
                                <InputGroupInput
                                    aria-label="Address"
                                    value="my-docs"
                                    readOnly
                                />
                                <InputGroupAddon place="end">
                                    .dev
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ["Page width", "1200", "px"],
                                ["Motion", "200", "ms"],
                            ].map(([name, value, unit]) => (
                                <div key={name} className="space-y-1">
                                    <p className="font-medium">{name}</p>
                                    <InputGroup>
                                        <InputGroupInput
                                            aria-label={name}
                                            value={value}
                                            readOnly
                                        />
                                        <InputGroupAddon place="end">
                                            {unit}
                                        </InputGroupAddon>
                                    </InputGroup>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div
                        className={cn(
                            "flex items-center gap-2 border-t p-3 transition-colors duration-300",
                            step === 0
                                ? "bg-warn-accent text-warn-dark dark:bg-muted-accent"
                                : "bg-success-accent text-success-dark dark:bg-muted-accent",
                        )}
                    >
                        <p className="flex-1 font-medium">
                            {step === 0 ? "Not saved" : "All saved"}
                        </p>
                        <Button size="sm" variant="outline">
                            Reset
                        </Button>
                        <Button size="sm">Save</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    phoneNumber: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <TileTitle
                        title="Invite a reviewer"
                        text="We send a link by text"
                    />
                    <PhoneInput
                        aria-label="Phone number"
                        defaultCountry="IN"
                        placeholder="Phone number"
                    />
                    <div className="rounded-lg border p-1.5 shadow-lg">
                        <div className="flex items-center gap-2 border-b p-2 pt-1">
                            <SearchIcon className="size-4 text-muted-foreground" />
                            <span>I</span>
                            <span className="-ml-1.5">
                                <Caret />
                            </span>
                        </div>
                        <div className="pt-1.5">
                            {COUNTRIES.map(({ code, name, dial }, index) => (
                                <div
                                    key={code}
                                    className={cn(
                                        "flex items-center gap-2 rounded-md p-2 transition-colors duration-300",
                                        step === index && "bg-secondary-accent",
                                    )}
                                >
                                    <span className="w-6 text-xs font-semibold text-muted-foreground">
                                        {code}
                                    </span>
                                    <span className="flex-1">{name}</span>
                                    <span className="text-muted-foreground">
                                        {dial}
                                    </span>
                                    <CheckIcon
                                        className={cn(
                                            "size-4",
                                            index !== 0 && "invisible",
                                        )}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    dateField: () => (
        <Steps count={3}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile className="justify-center gap-1.5 p-3">
                        <MaskInput
                            label="Release day"
                            mask="##/##/####"
                            value={DATES[step]?.text}
                        />
                        <p className="text-xs text-muted-foreground">
                            Day, month, year
                        </p>
                    </Tile>
                    <Tile className="items-center justify-center gap-0 border-0 bg-tone-2-accent p-3 text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
                        <p className="text-4xl font-semibold">
                            {DATES[step]?.day}
                        </p>
                        <p className="font-semibold">{DATES[step]?.month}</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    numberFields: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative grid h-40 place-items-center overflow-hidden bg-secondary-accent dark:bg-muted-accent">
                        <div
                            className="relative h-24 w-36 transition-transform duration-500"
                            style={{
                                scale: String((SCALES[step] ?? 100) / 100),
                            }}
                        >
                            <Picture
                                number={88}
                                className="h-full rounded-md"
                            />
                            <span className="absolute inset-0 rounded-md border-2 border-primary" />
                            {[
                                "-top-1 -left-1",
                                "-top-1 -right-1",
                                "-bottom-1 -left-1",
                                "-right-1 -bottom-1",
                            ].map((place) => (
                                <span
                                    key={place}
                                    className={`absolute size-2.5 border-2 border-primary bg-background ${place}`}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="space-y-3 border-t p-4">
                        <div className="flex items-center justify-between gap-3">
                            <p className="font-medium">Scale %</p>
                            <NumberInput
                                aria-label="Scale"
                                size="sm"
                                className="w-36"
                                value={SCALES[step]}
                            />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <p className="font-medium">Corner px</p>
                            <NumberInput
                                aria-label="Corner"
                                size="sm"
                                className="w-36"
                                value={6}
                            />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    commentEditor: () => (
        <Tile className="border-0 bg-tone-6-accent text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
            <p className="text-lg leading-6 font-semibold">Review note</p>
            <InputGroup className="text-foreground">
                <InputGroupAddon place="top" className="gap-0.5 border-b">
                    {[BoldIcon, ItalicIcon, LinkIcon, ListIcon, CodeIcon].map(
                        (Icon, index) => (
                            <Button
                                key={index}
                                size="icon-xs"
                                variant={
                                    index === 0 ? "secondary-light" : "ghost"
                                }
                                aria-label="Format"
                            >
                                <Icon />
                            </Button>
                        ),
                    )}
                </InputGroupAddon>
                <InputGroupTextarea
                    aria-label="Note"
                    rows={3}
                    resize="none"
                    value="The focus ring is clear in both themes. Please check the small size too."
                    readOnly
                />
                <InputGroupAddon place="bottom" className="justify-between">
                    <span className="text-xs">72 / 280</span>
                    <Button size="xs">Comment</Button>
                </InputGroupAddon>
            </InputGroup>
            <Progress aria-label="Letters used" size="sm" value={26} />
        </Tile>
    ),
    mentionPerson: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="relative h-72 gap-0 p-0">
                    <Picture number={23} className="absolute inset-0 h-full" />
                    <div className="relative flex h-full flex-col justify-end gap-2 bg-linear-to-t from-dark to-transparent p-3">
                        <div className="rounded-lg border bg-card p-1.5 shadow-lg">
                            {PEOPLE.map(({ short, name, tone }, index) => (
                                <div
                                    key={short}
                                    className={cn(
                                        "flex items-center gap-2 rounded-md p-1.5 transition-colors duration-300",
                                        step === index && "bg-secondary-accent",
                                    )}
                                >
                                    <Avatar size="sm">
                                        <AvatarFallback className={tone}>
                                            {short}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="flex-1">{name}</span>
                                    {step === index && (
                                        <span className="text-xs text-muted-foreground">
                                            Enter
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                        <InputGroup className="border-primary ring-3 ring-ring">
                            <span className="flex min-h-10 flex-1 items-center gap-1 px-3">
                                Nice crop,
                                <span className="font-semibold text-tone-2-dark">
                                    @T
                                </span>
                                <span className="-ml-1">
                                    <Caret />
                                </span>
                            </span>
                            <InputGroupAddon place="end">
                                <AtSignIcon className="size-4" />
                            </InputGroupAddon>
                        </InputGroup>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    labelSearch: () => (
        <Tile look="primary">
            <p className="text-lg leading-6 font-semibold">Label this page</p>
            <div className="relative text-foreground">
                <TagsInput
                    aria-label="Labels"
                    size="sm"
                    value={["forms", "themes"]}
                />
                <span className="absolute inset-y-0 left-40 flex items-center gap-0.5">
                    da
                    <Caret />
                </span>
            </div>
            <div className="rounded-lg border bg-card p-1.5 text-foreground dark:bg-muted-accent">
                {SUGGESTIONS.map(({ rest, pages }, index) => (
                    <div
                        key={rest}
                        className={cn(
                            "flex justify-between rounded-md p-2",
                            index === 0 && "bg-secondary-accent",
                        )}
                    >
                        <span>
                            <b>da</b>
                            {rest}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {pages}
                        </span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    renamePage: () => (
        <Tile className="gap-0 p-0">
            <div className="h-20">
                <Picture number={10} className="h-full" />
            </div>
            <div className="space-y-3 p-4">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    Docs
                    <ChevronRightIcon className="size-3" />
                    Guides
                    <PencilIcon className="ml-auto size-4" />
                </p>
                <div className="flex gap-1.5">
                    <Input
                        aria-label="Page title"
                        className="min-w-0 flex-1 border-primary text-lg font-semibold ring-3 ring-ring"
                        value="Getting started"
                        readOnly
                    />
                    <Button size="icon" aria-label="Save">
                        <CheckIcon />
                    </Button>
                    <Button size="icon" variant="outline" aria-label="Cancel">
                        <XIcon />
                    </Button>
                </div>
                <div className="space-y-1.5">
                    <span className="block h-2 rounded-full bg-muted-accent" />
                    <span className="block h-2 w-3/5 rounded-full bg-muted-accent" />
                </div>
            </div>
        </Tile>
    ),
    commandInput: () => (
        <Steps count={4} every={2} start={3}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex gap-1.5">
                        {["bg-tone-8", "bg-tone-6", "bg-tone-4"].map((dot) => (
                            <span
                                key={dot}
                                className={`size-2.5 rounded-full ${dot}`}
                            />
                        ))}
                    </div>
                    <InputGroup className="font-mono text-foreground">
                        <InputGroupAddon>$</InputGroupAddon>
                        <InputGroupInput
                            aria-label="Command"
                            value={COMMANDS[step]}
                            readOnly
                        />
                        <InputGroupAddon place="end">
                            <KeyboardShortcut keys="enter" size="sm" />
                        </InputGroupAddon>
                    </InputGroup>
                    <div
                        className={cn(
                            "space-y-1 font-mono text-xs transition-opacity duration-300",
                            step < 3 && "opacity-30",
                        )}
                    >
                        {["dialog.tsx", "dialog-definition.ts", "index.ts"].map(
                            (file) => (
                                <p key={file} className="flex gap-2">
                                    <CheckIcon className="size-4 text-tone-4-light dark:text-tone-4-dark" />
                                    {file}
                                </p>
                            ),
                        )}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    oneTimeCode: () => (
        <Steps count={4} every={1} start={3}>
            {(step) => (
                <Tile className="items-center gap-2 p-3">
                    <p
                        className={cn(
                            "flex items-center gap-1.5 font-semibold transition-colors duration-300",
                            step === 3 && "text-success-dark",
                        )}
                    >
                        <ShieldCheckIcon
                            className={`size-5 ${step === 3 ? MOVES.beat : ""}`}
                        />
                        Two step sign in
                    </p>
                    <InputOtp
                        label="Sign in code"
                        labelHidden
                        size="sm"
                        maxLength={6}
                        value={CODES[step]}
                        state={step === 3 ? "success" : "none"}
                    />
                </Tile>
            )}
        </Steps>
    ),
    promptBox: () => (
        <Tile look="secondary">
            <p className="flex items-center gap-2 text-lg leading-6 font-semibold">
                <SparklesIcon
                    className={`size-5 dark:text-secondary-dark ${MOVES.beat}`}
                />
                Ask the builder
            </p>
            <InputGroup className="text-foreground">
                <InputGroupAddon place="top" className="*:flex-nowrap">
                    <Attachment layout="compact">
                        <AttachmentMedia>
                            <FileTextIcon />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>tokens.json</AttachmentTitle>
                        </AttachmentContent>
                    </Attachment>
                    <Attachment layout="compact" state="uploading">
                        <AttachmentMedia />
                        <AttachmentContent>
                            <AttachmentTitle>sketch.png</AttachmentTitle>
                            <AttachmentDescription>
                                Uploading
                            </AttachmentDescription>
                        </AttachmentContent>
                    </Attachment>
                </InputGroupAddon>
                <InputGroupTextarea
                    aria-label="Prompt"
                    rows={2}
                    resize="none"
                    value="Make a sign in page with these colors"
                    readOnly
                />
                <InputGroupAddon place="bottom" className="justify-between">
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Attach a file"
                    >
                        <PaperclipIcon />
                    </Button>
                    <Button size="icon-sm" aria-label="Send">
                        <ArrowUpIcon />
                    </Button>
                </InputGroupAddon>
            </InputGroup>
        </Tile>
    ),
};
