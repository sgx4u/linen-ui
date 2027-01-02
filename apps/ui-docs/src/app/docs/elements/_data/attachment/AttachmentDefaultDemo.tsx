"use client";

import { type JSX, type ReactNode, useRef, useState } from "react";
import {
    FileArchiveIcon,
    FilePlayIcon,
    FileTextIcon,
    PaperclipIcon,
    XIcon,
} from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";

type FileType = {
    readonly id: string;
    readonly name: string;
    readonly text: string;
    /** With no icon of its own, a file shows a plain file mark. */
    readonly icon?: ReactNode;
    readonly isUploading?: boolean;
};

const start: readonly FileType[] = [
    {
        id: "guide",
        name: "getting-started.pdf",
        text: "Document · 1.8 MB",
        icon: <FileTextIcon className="text-danger-dark" aria-hidden="true" />,
    },
    {
        id: "recording",
        name: "dialog-recording.mp4",
        text: "Video · 28 MB",
        icon: (
            <FilePlayIcon className="text-secondary-dark" aria-hidden="true" />
        ),
    },
    {
        id: "components",
        name: "components.zip",
        text: "Archive · 12 MB",
        icon: <FileArchiveIcon className="text-warn-dark" aria-hidden="true" />,
    },
];

export function AttachmentDefaultDemo(): JSX.Element {
    const list = useRef<HTMLDivElement>(null);
    const picker = useRef<HTMLInputElement>(null);
    const [files, setFiles] = useState(start);

    const addFiles = (picked: readonly File[]): void => {
        const added = picked.map(({ name, size }) => ({
            id: crypto.randomUUID(),
            name,
            text: `${Math.ceil(size / 1024)} KB`,
        }));
        setFiles((current) => [
            ...current,
            ...added.map((file) => ({ ...file, isUploading: true })),
        ]);

        // Upload the files here. This demo only waits.
        setTimeout(() => {
            setFiles((current) =>
                current.map(
                    (file) => added.find(({ id }) => id === file.id) ?? file,
                ),
            );
        }, 2000);
    };

    const removeFile = (id: string, button: HTMLButtonElement): void => {
        // The button goes with its file, so focus moves to the one after it.
        const buttons = [...(list.current?.querySelectorAll("button") ?? [])];
        buttons[buttons.indexOf(button) + 1]?.focus();
        setFiles((current) => current.filter((file) => file.id !== id));
    };

    return (
        <div ref={list} className="flex w-full max-w-sm flex-col gap-3">
            {files.map(({ id, name, text, icon, isUploading = false }) => (
                <Attachment
                    key={id}
                    state={isUploading ? "uploading" : "ready"}
                >
                    <AttachmentMedia>{icon}</AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>{name}</AttachmentTitle>
                        <AttachmentDescription>
                            {isUploading ? `Uploading ${text}` : text}
                        </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions className="ms-auto">
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            className="size-5 hover:bg-danger-accent hover:text-danger-dark"
                            aria-label={`Remove ${name}`}
                            onClick={(event) =>
                                removeFile(id, event.currentTarget)
                            }
                        >
                            <XIcon className="size-3" aria-hidden="true" />
                        </Button>
                    </AttachmentActions>
                </Attachment>
            ))}

            <input
                ref={picker}
                type="file"
                multiple
                hidden
                onChange={(event) => {
                    addFiles([...(event.target.files ?? [])]);
                    // Lets the same file be picked again.
                    event.target.value = "";
                }}
            />
            <Button
                variant="ghost"
                size="sm"
                className="self-center"
                onClick={() => picker.current?.click()}
            >
                <PaperclipIcon aria-hidden="true" />
                Attach a file
            </Button>
        </div>
    );
}
