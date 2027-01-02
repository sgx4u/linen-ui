"use client";

import { type JSX, useEffect, useRef, useState } from "react";
import { formatBytes } from "@sgx4u/number";
import { CloudUploadIcon, RotateCwIcon, XIcon } from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import {
    FileInput,
    FileInputDescription,
    FileInputTitle,
} from "@/components/ui/file-input";
import { Progress } from "@/components/ui/progress";

type UploadType = {
    readonly id: string;
    readonly name: string;
    readonly size: number;
    /** From 0 to 100. */
    readonly progress: number;
    readonly hasFailed?: boolean;
};

const START: readonly UploadType[] = [
    { id: "guide", name: "guide.pdf", size: 1_800_000, progress: 100 },
    {
        id: "video",
        name: "dialog-tour.mp4",
        size: 28_000_000,
        progress: 62,
        hasFailed: true,
    },
];

export function FileInputProgressDemo(): JSX.Element {
    const list = useRef<HTMLDivElement>(null);
    const [uploads, setUploads] = useState(START);
    const isUploading = uploads.some(
        ({ progress, hasFailed }) => progress < 100 && !hasFailed,
    );

    // Upload the files here. This demo only counts.
    useEffect(() => {
        if (!isUploading) return;

        const timer = setInterval(() => {
            setUploads((current) =>
                current.map((upload) =>
                    upload.hasFailed
                        ? upload
                        : {
                              ...upload,
                              progress: Math.min(upload.progress + 4, 100),
                          },
                ),
            );
        }, 120);

        return () => clearInterval(timer);
    }, [isUploading]);

    /** Focuses the remove button of an upload, and tells whether it has one. */
    function focusRemove(upload: UploadType | undefined): boolean {
        const button = list.current?.querySelector<HTMLElement>(
            `[data-remove="${upload?.id ?? ""}"]`,
        );
        button?.focus();
        return button != null;
    }

    function retry(upload: UploadType): void {
        // The button goes away, so focus moves to the one beside it.
        focusRemove(upload);
        setUploads(
            uploads.map((one) =>
                one === upload ? { ...one, hasFailed: false } : one,
            ),
        );
    }

    function remove(upload: UploadType): void {
        // The button goes with its file, so focus moves to another one, or to
        // the field when there is none.
        const at = uploads.indexOf(upload);
        if (!focusRemove(uploads[at + 1]) && !focusRemove(uploads[at - 1]))
            list.current?.querySelector("input")?.focus();
        setUploads(uploads.filter((one) => one !== upload));
    }

    return (
        <div ref={list} className="flex w-full max-w-md flex-col gap-3">
            <FileInput
                name="uploads"
                multiple
                value={[]}
                onValueChange={(files) =>
                    setUploads([
                        ...files.map(({ name, size }) => ({
                            id: crypto.randomUUID(),
                            name,
                            size,
                            progress: 0,
                        })),
                        ...uploads,
                    ])
                }
            >
                <CloudUploadIcon
                    className="size-8 text-muted-foreground"
                    aria-hidden="true"
                />
                <FileInputTitle overLabel="Release to upload">
                    Drop files to upload
                </FileInputTitle>
                <FileInputDescription>
                    You can keep working while they upload
                </FileInputDescription>
            </FileInput>
            {uploads.map((upload) => {
                const { id, name, size, progress, hasFailed = false } = upload;
                const total = formatBytes({
                    bytes: size,
                    maximumFractionDigits: 1,
                });
                const running = progress < 100 ? `${progress}% of ` : "";

                return (
                    <Attachment key={id} state={hasFailed ? "failed" : "ready"}>
                        <AttachmentMedia />
                        <AttachmentContent className="flex-1">
                            <AttachmentTitle>{name}</AttachmentTitle>
                            <AttachmentDescription>
                                {hasFailed
                                    ? "The connection was lost"
                                    : `${running}${total}`}
                            </AttachmentDescription>
                            {progress < 100 && !hasFailed && (
                                <Progress
                                    size="sm"
                                    value={progress}
                                    aria-label={`Upload of ${name}`}
                                    className="mbs-1.5"
                                />
                            )}
                        </AttachmentContent>
                        <AttachmentActions>
                            {hasFailed && (
                                <Button
                                    size="icon-xs"
                                    variant="ghost"
                                    aria-label={`Try ${name} again`}
                                    onClick={() => retry(upload)}
                                >
                                    <RotateCwIcon aria-hidden="true" />
                                </Button>
                            )}
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label={`Remove ${name}`}
                                data-remove={id}
                                onClick={() => remove(upload)}
                            >
                                <XIcon aria-hidden="true" />
                            </Button>
                        </AttachmentActions>
                    </Attachment>
                );
            })}
        </div>
    );
}
