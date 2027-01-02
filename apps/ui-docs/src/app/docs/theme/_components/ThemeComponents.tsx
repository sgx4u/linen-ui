"use client";

import { type JSX, type ReactNode, useState } from "react";
import {
    BellIcon,
    BoldIcon,
    CopyIcon,
    FileCodeIcon,
    ItalicIcon,
    PencilIcon,
    PlusIcon,
    RefreshCwIcon,
    ShareIcon,
    TrashIcon,
    UnderlineIcon,
} from "lucide-react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeBlock } from "@/components/ui/code-block";
import { CommandModule } from "@/components/ui/command-module";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { DropdownMenuModule } from "@/components/ui/dropdown-menu-module";
import { EmptyModule } from "@/components/ui/empty-module";
import { FileInputModule } from "@/components/ui/file-input-module";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { InputOtp } from "@/components/ui/input-otp";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { PaginationModule } from "@/components/ui/pagination-module";
import { PasswordInput } from "@/components/ui/password-input";
import { PopoverModule } from "@/components/ui/popover-module";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Rating } from "@/components/ui/rating";
import { SelectModule } from "@/components/ui/select-module";
import { Skeleton } from "@/components/ui/skeleton";
import { StepperModule } from "@/components/ui/stepper-module";
import { TimelineModule } from "@/components/ui/timeline-module";
import { toasts } from "@/components/ui/toast";
import { ToastModule } from "@/components/ui/toast-module";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { TooltipModule } from "@/components/ui/tooltip-module";

const PEOPLE = [
    { name: "Theme Designer", image: IMAGES.USER[1], access: "Edit" },
    { name: "Docs Writer", image: IMAGES.USER[4], access: "Comment" },
    { name: "Page Builder", image: IMAGES.USER[3], access: "View" },
];

const EVENTS = [
    { title: "Page published", text: "Theme Designer, 10:24" },
    { title: "Review finished", text: "Code Reviewer, 9:50" },
    { title: "Draft written", text: "Docs Writer, 9:05" },
];

const STATUSES = [
    { status: "success", title: "Saved", text: "Every change is stored." },
    { status: "warn", title: "Draft", text: "Readers cannot see it yet." },
    { status: "danger", title: "Not sent", text: "Check your connection." },
] as const;

const FORMATS = [
    { name: "Bold", icon: BoldIcon },
    { name: "Italic", icon: ItalicIcon },
    { name: "Underline", icon: UnderlineIcon },
];

const TOOLS = [
    { name: "Edit", icon: PencilIcon },
    { name: "Copy", icon: CopyIcon },
    { name: "Share", icon: ShareIcon },
];

const CODE = `import { Button } from "@/components/ui/button";

export function Save() {
    return <Button>Save page</Button>;
}`;

/** Renders one sample in a frame, with a title when it has none of its own. */
function Tile({
    title,
    children,
}: {
    title?: string;
    children: ReactNode;
}): JSX.Element {
    return (
        <section className="grid grid-cols-1 gap-3 rounded-xl border p-6">
            {title !== undefined && (
                <h3 className="text-lg leading-6 font-semibold">{title}</h3>
            )}
            {children}
        </section>
    );
}

/** Renders the form of a new account. */
function AccountTile(): JSX.Element {
    return (
        <Tile title="Create your account">
            <form
                className="grid gap-4"
                onSubmit={(event) => event.preventDefault()}
            >
                <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                />
                <PasswordInput
                    label="Password"
                    autoComplete="new-password"
                    strength
                />
                <Checkbox label="Send me the release notes" defaultChecked />
                <Button type="submit">Create account</Button>
            </form>
        </Tile>
    );
}

/** Renders the ways to open something over the page. */
function OverlaysTile(): JSX.Element {
    return (
        <Tile title="Menus and dialogs">
            <div className="flex flex-wrap gap-2">
                <DropdownMenuModule
                    label="Menu"
                    triggerProps={{ variant: "outline" }}
                    items={[
                        { value: "page", type: "label", content: "Page" },
                        { value: "edit", content: "Edit" },
                        { value: "copy", content: "Make a copy" },
                        { value: "line", type: "separator" },
                        { value: "archive", content: "Archive" },
                    ]}
                />
                <PopoverModule
                    triggerLabel="Popover"
                    title="Page details"
                    description="Written by Docs Writer, read by 412 people."
                />
                <Dialog>
                    <DialogTrigger variant="outline">Dialog</DialogTrigger>
                    <DialogContent size="sm">
                        <DialogTitle>Publish this page?</DialogTitle>
                        <DialogDescription>
                            Everyone with the link can read it.
                        </DialogDescription>
                        <div className="mbs-3 flex justify-end gap-2">
                            <DialogClose variant="ghost">Cancel</DialogClose>
                            <DialogClose variant="primary">Publish</DialogClose>
                        </div>
                    </DialogContent>
                </Dialog>
                <Button
                    variant="outline"
                    onClick={() => {
                        toasts.add({
                            title: "Page published",
                            description: "Your readers can see it now.",
                            status: "success",
                        });
                    }}
                >
                    <BellIcon aria-hidden="true" />
                    Toast
                </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                    label="Text style"
                    size="sm"
                    multiple
                    defaultValue={["Bold"]}
                >
                    {FORMATS.map(({ name, icon: Icon }) => (
                        <ToggleGroupItem
                            key={name}
                            value={name}
                            aria-label={name}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <div className="flex">
                    {TOOLS.map(({ name, icon: Icon }) => (
                        <TooltipModule key={name} label={name}>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={name}
                            >
                                <Icon aria-hidden="true" />
                            </Button>
                        </TooltipModule>
                    ))}
                </div>
                <KeyboardShortcut keys="Ctrl+K" className="ms-auto" />
            </div>
        </Tile>
    );
}

/** Renders the people of a team, and what each can do. */
function TeamTile(): JSX.Element {
    return (
        <Tile title="Team">
            <ul className="space-y-2">
                {PEOPLE.map(({ name, image, access }) => (
                    <li key={name} className="flex items-center gap-2">
                        <AvatarModule name={name} src={image} size="sm" />
                        <span className="min-w-0 flex-1 truncate text-sm">
                            {name}
                        </span>
                        <SelectModule
                            size="sm"
                            className="w-32"
                            aria-label={`What ${name} can do`}
                            defaultValue={access}
                            options={["Edit", "Comment", "View"]}
                        />
                    </li>
                ))}
            </ul>
            <Button variant="outline" size="sm">
                <PlusIcon aria-hidden="true" />
                Invite someone
            </Button>
        </Tile>
    );
}

/** Renders a card with a picture and a score. */
function PictureTile(): JSX.Element {
    return (
        <section className="overflow-hidden rounded-xl border">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/58.webp`}
                alt="A path through an autumn forest"
                className="aspect-video w-full"
            />
            <div className="grid gap-3 p-6">
                <div>
                    <h3 className="text-lg leading-6 font-semibold">
                        Quiet pages
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        A template with large pictures and little text.
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Rating
                        label="Rate this template"
                        labelHidden
                        defaultValue={4}
                    />
                    <Button size="sm" variant="secondary">
                        Use it
                    </Button>
                </div>
            </div>
        </section>
    );
}

/** Renders the content of a card while it loads, and after it. */
function LoadingTile(): JSX.Element {
    const [loading, setLoading] = useState(true);

    return (
        <Tile title="Loading">
            <div className="flex items-center gap-2" aria-busy={loading}>
                <Skeleton
                    loading={loading}
                    shape="block"
                    className="size-10 rounded-full"
                >
                    <AvatarModule name="Page Builder" src={IMAGES.USER[3]} />
                </Skeleton>
                <div className="flex-1 text-sm">
                    <Skeleton loading={loading} className="h-5 w-28">
                        <p className="font-medium">Page Builder</p>
                    </Skeleton>
                    <Skeleton loading={loading} className="h-5 w-40">
                        <p className="text-muted-foreground">
                            Builds the pages
                        </p>
                    </Skeleton>
                </div>
            </div>
            <Button
                size="sm"
                variant="outline"
                onClick={() => setLoading(!loading)}
            >
                {loading ? "Show it" : "Load again"}
            </Button>
        </Tile>
    );
}

/** Renders many components side by side, in the theme of the page. */
export function ThemeComponents(): JSX.Element {
    return (
        <div className="@container mbs-3">
            <div className="grid grid-cols-1 items-start gap-4 @2xl:grid-cols-2">
                <div className="grid grid-cols-1 gap-4">
                    <AccountTile />
                    <OverlaysTile />
                    <PictureTile />
                    <Tile title="Activity">
                        <TimelineModule
                            aria-label="Activity of the page"
                            variant="content"
                            items={EVENTS.map(({ title, text }) => ({
                                content: (
                                    <>
                                        <p className="text-sm font-medium">
                                            {title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {text}
                                        </p>
                                    </>
                                ),
                            }))}
                        />
                    </Tile>
                    <Tile title="Code from your email">
                        <InputOtp
                            label="Code from your email"
                            labelHidden
                            maxLength={4}
                            defaultValue="24"
                        />
                    </Tile>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <CommandModule
                        label="Actions"
                        placeholder="What do you want to do?"
                        className="border"
                        options={[
                            {
                                value: "add",
                                label: "Add a component",
                                icon: <PlusIcon />,
                                group: "Components",
                            },
                            {
                                value: "update",
                                label: "Update a component",
                                icon: <RefreshCwIcon />,
                                group: "Components",
                            },
                            {
                                value: "source",
                                label: "Open the source",
                                icon: <FileCodeIcon />,
                                group: "File",
                            },
                            {
                                value: "delete",
                                label: "Delete the file",
                                icon: <TrashIcon />,
                                group: "File",
                            },
                        ]}
                    />
                    <TeamTile />
                    <div className="grid gap-3">
                        {STATUSES.map(({ status, title, text }) => (
                            <Alert key={status} status={status}>
                                <AlertIcon />
                                <AlertContent>
                                    <AlertTitle>{title}</AlertTitle>
                                    <AlertDescription>{text}</AlertDescription>
                                </AlertContent>
                            </Alert>
                        ))}
                        <ToastModule
                            status="pending"
                            title="Building the pages"
                            description="The preview opens when it is ready."
                        />
                    </div>
                    <Tile>
                        <RadioGroup label="Who can read it" defaultValue="team">
                            <RadioGroupItem value="all">
                                Everyone
                            </RadioGroupItem>
                            <RadioGroupItem value="team">
                                My team
                            </RadioGroupItem>
                            <RadioGroupItem value="me">Only me</RadioGroupItem>
                        </RadioGroup>
                    </Tile>
                    <FileInputModule
                        label="Drop pictures here"
                        hint="PNG or JPG"
                        accept="image/*"
                        multiple
                    />
                    <EmptyModule
                        className="rounded-xl border p-6"
                        icon={<BellIcon />}
                        title="You are all caught up"
                        description="New messages show up here."
                    />
                    <LoadingTile />
                </div>

                <div className="grid grid-cols-1 gap-4 @2xl:col-span-2">
                    <Tile>
                        <StepperModule
                            interactive
                            defaultValue={1}
                            items={[
                                { title: "Write", content: "The text" },
                                { title: "Style", content: "The theme" },
                                { title: "Publish", content: "For everyone" },
                            ]}
                        />
                        <div className="flex justify-center">
                            <PaginationModule
                                count={12}
                                defaultPage={2}
                                siblings={0}
                            />
                        </div>
                    </Tile>
                    <CodeBlock code={CODE} language="tsx" label="Save.tsx" />
                </div>
            </div>
        </div>
    );
}
