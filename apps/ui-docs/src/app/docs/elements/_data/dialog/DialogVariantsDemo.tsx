"use client";

import { type JSX, useState } from "react";
import { FileDiff, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const PROJECT = "my-ui-app";

const CHANGES = [
    { file: "app/page.tsx", added: 48, removed: 12 },
    { file: "components/ui/card/card.tsx", added: 9, removed: 31 },
    { file: "app/globals.css", added: 22, removed: 4 },
];

const LOSSES = [
    "24 components and your edits to them",
    "8 pages built with those components",
    "Your theme colors in globals.css",
];

export function DialogVariantsDemo(): JSX.Element {
    const [deleting, setDeleting] = useState(false);
    const [name, setName] = useState("");
    const close = (): void => {
        setDeleting(false);
        setName("");
    };

    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Dialog modal={false}>
                <DialogTrigger>Not modal</DialogTrigger>
                <DialogContent className="fixed inset-0 h-fit shadow-lg">
                    <DialogTitle className="pe-8">Review changes</DialogTitle>
                    <DialogDescription>
                        The page behind stays usable. A press outside or Escape
                        closes this.
                    </DialogDescription>

                    <ul className="mbs-3 divide-y divide-border rounded-xl border">
                        {CHANGES.map(({ file, added, removed }) => (
                            <li
                                key={file}
                                className="flex items-center gap-2 p-3 text-sm"
                            >
                                <FileDiff
                                    className="size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 truncate font-mono text-xs">
                                    {file}
                                </span>
                                <span className="text-xs text-success-dark tabular-nums">
                                    +{added}
                                </span>
                                <span className="text-xs text-danger-dark tabular-nums">
                                    −{removed}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="mbs-3">
                        <Input
                            label="Message"
                            defaultValue="Add a Card to the home page"
                        />
                    </div>

                    <div className="mbs-3 flex flex-wrap items-center justify-end gap-2">
                        <DialogClose variant="ghost">Keep editing</DialogClose>
                        <DialogClose>Commit 3 files</DialogClose>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog
                open={deleting}
                onOpenChange={(next) => next && setDeleting(true)}
            >
                <DialogTrigger variant="danger">Delete project</DialogTrigger>
                <DialogContent role="alertdialog">
                    <div className="flex gap-2">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-danger-accent text-danger-dark">
                            <TriangleAlert
                                className="size-5"
                                aria-hidden="true"
                            />
                        </span>
                        <div>
                            <DialogTitle>Delete this project?</DialogTitle>
                            <DialogDescription>
                                This cannot be undone. Only the buttons below
                                close this dialog.
                            </DialogDescription>
                        </div>
                    </div>

                    <div className="mbs-3 rounded-xl border border-danger-light bg-danger-accent p-3 text-sm">
                        <p className="font-medium">You will lose</p>
                        <ul className="list-disc space-y-2 ps-5 text-muted-foreground">
                            {LOSSES.map((loss) => (
                                <li key={loss}>{loss}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="mbs-3">
                        <Input
                            label={`Type ${PROJECT} to confirm`}
                            autoComplete="off"
                            value={name}
                            onChange={(event) =>
                                setName(event.currentTarget.value)
                            }
                        />
                    </div>

                    <div className="mbs-3 flex flex-wrap items-center justify-end gap-2">
                        <Button variant="ghost" onClick={close}>
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            disabled={name !== PROJECT}
                            onClick={close}
                        >
                            Delete project
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
