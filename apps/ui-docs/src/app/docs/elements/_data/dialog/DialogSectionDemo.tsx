"use client";

import { useRef, useState, type JSX } from "react";
import { flushSync } from "react-dom";
import { FileCode, FileText, Folder, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";

const FILES = [
    { icon: Folder, name: "components/ui", detail: "24 files" },
    { icon: FileCode, name: "button.tsx", detail: "3 KB" },
    { icon: FileCode, name: "dialog.tsx", detail: "6 KB" },
    { icon: FileText, name: "globals.css", detail: "4 KB" },
    { icon: FileCode, name: "page.tsx", detail: "2 KB" },
];

export function DialogSectionDemo(): JSX.Element {
    const [section, setSection] = useState<HTMLElement | null>(null);
    const [files, setFiles] = useState(FILES);
    const [file, setFile] = useState("");
    const [open, setOpen] = useState(false);
    const list = useRef<HTMLUListElement>(null);

    /** Shows these files. The pressed button goes away, so the list gets focus. */
    const show = (next: typeof FILES): void => {
        flushSync(() => {
            setFiles(next);
            setOpen(false);
        });
        list.current?.focus();
    };

    return (
        <div ref={setSection} className="w-full max-w-lg rounded-xl border">
            <div className="flex h-12 items-center justify-between border-b px-3">
                <p className="text-sm font-semibold">Project files</p>
                {files.length < FILES.length && (
                    <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => show(FILES)}
                    >
                        <Undo2 aria-hidden="true" />
                        Bring back
                    </Button>
                )}
            </div>
            <ul
                ref={list}
                tabIndex={-1}
                aria-label="Project files"
                className="min-h-59 divide-y divide-border"
            >
                {files.map(({ icon: Icon, name, detail }) => (
                    <li
                        key={name}
                        className="flex items-center gap-2 px-3 py-2"
                    >
                        <Icon
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate text-sm">
                            {name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {detail}
                        </span>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${name}`}
                            onClick={() => {
                                setFile(name);
                                setOpen(true);
                            }}
                        >
                            <Trash2 aria-hidden="true" />
                        </Button>
                    </li>
                ))}
            </ul>

            {/* It opens in the middle of the list, not of the window. */}
            <Dialog open={open} onOpenChange={setOpen} section={section}>
                <DialogContent size="xs" className="text-center">
                    <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-danger-accent text-danger-dark">
                        <Trash2 className="size-5" aria-hidden="true" />
                    </span>
                    <DialogTitle className="mbs-3">
                        Delete this file?
                    </DialogTitle>
                    <DialogDescription>
                        {file} is deleted from your app.
                    </DialogDescription>
                    <div className="mbs-3 grid grid-cols-2 gap-2">
                        <DialogClose variant="outline">Keep it</DialogClose>
                        <Button
                            variant="danger"
                            onClick={() =>
                                show(files.filter((it) => it.name !== file))
                            }
                        >
                            Delete
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
