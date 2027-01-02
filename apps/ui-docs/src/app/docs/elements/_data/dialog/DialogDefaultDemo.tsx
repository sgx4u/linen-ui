"use client";

import { type FormEvent, type JSX, useState } from "react";
import { GlobeIcon, LockIcon, PencilIcon } from "lucide-react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Background } from "@/components/ui/background";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import { SelectModule } from "@/components/ui/select-module";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { IMAGES } from "@/constants/image.constant";

const ABOUT_LENGTH = 160;

const PROJECT = {
    name: "Linen UI",
    framework: "Next.js",
    website: "https://linen-ui.com",
    about: "A UI library for people and AI agents. The code of every component is yours.",
    isPublic: true,
};

function ProjectCover({
    className,
}: {
    readonly className: string;
}): JSX.Element {
    return (
        <Background
            variant="bg-gradient"
            texture="grain"
            colors={["bg-tone-7", "bg-tone-8", "bg-tone-10", "bg-tone-2"]}
            className={className}
        />
    );
}

function ProjectLogo(): JSX.Element {
    return (
        <AvatarModule
            name="Linen UI"
            src={IMAGES.LOGO}
            className="size-18 bg-dark ring-4 ring-background"
        />
    );
}

export function DialogDefaultDemo(): JSX.Element {
    const [project, setProject] = useState(PROJECT);
    const [draft, setDraft] = useState(PROJECT);
    const [open, setOpen] = useState(false);

    const save = (event: FormEvent): void => {
        event.preventDefault();
        setProject(draft);
        setOpen(false);
    };

    return (
        <div className="w-full max-w-md overflow-hidden rounded-xl border">
            <ProjectCover className="h-28 min-h-0" />
            <div className="p-6">
                <div className="-mbs-12 flex items-end justify-between gap-4">
                    <ProjectLogo />
                    <Dialog
                        open={open}
                        onOpenChange={(next) => {
                            setOpen(next);
                            if (next) setDraft(project);
                        }}
                    >
                        <DialogTrigger>
                            <PencilIcon aria-hidden="true" />
                            Edit project
                        </DialogTrigger>
                        <DialogContent
                            padding="none"
                            className="max-h-[calc(100dvh-2rem)] overflow-auto"
                        >
                            <ProjectCover className="h-20 min-h-0 rounded-t-xl" />
                            <form className="px-6 pb-6" onSubmit={save}>
                                <div className="-mbs-9 mbe-3 flex">
                                    <ProjectLogo />
                                </div>
                                <DialogTitle>Edit project</DialogTitle>
                                <DialogDescription>
                                    This is what people read first on the docs
                                    site.
                                </DialogDescription>

                                <div className="mbs-3 grid gap-4 mobile:grid-cols-2">
                                    <Input
                                        label="Project name"
                                        required
                                        value={draft.name}
                                        onChange={(event) =>
                                            setDraft({
                                                ...draft,
                                                name: event.currentTarget.value,
                                            })
                                        }
                                    />
                                    <FieldModule label="Framework">
                                        <SelectModule
                                            options={["Next.js", "Vite"]}
                                            value={draft.framework}
                                            onValueChange={(framework) =>
                                                setDraft({
                                                    ...draft,
                                                    framework,
                                                })
                                            }
                                        />
                                    </FieldModule>
                                    <div className="mobile:col-span-2">
                                        <Input
                                            label="Website"
                                            type="url"
                                            value={draft.website}
                                            onChange={(event) =>
                                                setDraft({
                                                    ...draft,
                                                    website:
                                                        event.currentTarget
                                                            .value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="mobile:col-span-2">
                                        <Textarea
                                            label="About"
                                            rows={3}
                                            maxLength={ABOUT_LENGTH}
                                            value={draft.about}
                                            onChange={(event) =>
                                                setDraft({
                                                    ...draft,
                                                    about: event.currentTarget
                                                        .value,
                                                })
                                            }
                                        />
                                        <p className="mbs-1.5 text-end text-xs text-muted-foreground tabular-nums">
                                            {draft.about.length}/{ABOUT_LENGTH}
                                        </p>
                                    </div>
                                </div>

                                <div className="mbs-4 flex items-center gap-2 rounded-xl border p-3">
                                    <GlobeIcon
                                        className="size-5 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium">
                                            Public docs
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Anyone with the link can read the
                                            guides.
                                        </p>
                                    </div>
                                    <Switch
                                        aria-label="Public docs"
                                        checked={draft.isPublic}
                                        onCheckedChange={(isPublic) =>
                                            setDraft({ ...draft, isPublic })
                                        }
                                    />
                                </div>

                                <div className="mbs-6 flex flex-wrap items-center justify-end gap-2">
                                    <DialogClose variant="ghost">
                                        Cancel
                                    </DialogClose>
                                    <Button type="submit">Save changes</Button>
                                </div>
                            </form>
                            <DialogClose
                                variant="ghost"
                                size="icon-sm"
                                className="absolute inset-e-3 top-3"
                            />
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="mbs-3 flex items-center gap-2">
                    <p className="min-w-0 truncate text-lg leading-6 font-semibold">
                        {project.name}
                    </p>
                    <Badge
                        size="sm"
                        variant={
                            project.isPublic ? "success-light" : "muted-light"
                        }
                    >
                        {project.isPublic ? (
                            <GlobeIcon aria-hidden="true" />
                        ) : (
                            <LockIcon aria-hidden="true" />
                        )}
                        {project.isPublic ? "Public" : "Private"}
                    </Badge>
                </div>
                <Text variant="small" className="wrap-break-word">
                    {project.about}
                </Text>
            </div>
        </div>
    );
}
