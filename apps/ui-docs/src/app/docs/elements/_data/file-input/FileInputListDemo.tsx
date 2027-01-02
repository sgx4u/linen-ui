"use client";

import { type JSX, useState } from "react";
import { formatBytes } from "@sgx4u/number";
import { SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    FileInput,
    FileInputDescription,
    FileInputIcon,
    FileInputItem,
    FileInputList,
    FileInputRemove,
    FileInputTitle,
} from "@/components/ui/file-input";
import { toasts } from "@/components/ui/toast";

const START: readonly File[] = [
    new File(["Dialog closes too early. ".repeat(180)], "error-log.txt"),
    new File(["export function Page() {} ".repeat(60)], "page.tsx"),
];

export function FileInputListDemo(): JSX.Element {
    const [files, setFiles] = useState(START);
    const total = files.reduce((sum, { size }) => sum + size, 0);

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 gap-4 tablet:grid-cols-2">
            <FileInput
                name="attachments"
                multiple
                value={files}
                onValueChange={setFiles}
                className="min-h-44"
            >
                <FileInputIcon />
                <FileInputTitle>Add files to your report</FileInputTitle>
                <FileInputDescription>
                    A log, your code or a screenshot
                </FileInputDescription>
            </FileInput>
            <div className="flex flex-col gap-3">
                <FileInputList
                    aria-label="Files of your report"
                    files={files}
                    onFilesChange={setFiles}
                >
                    {files.map((file, index) => (
                        <FileInputItem
                            key={`${file.name} ${index}`}
                            file={file}
                        >
                            <FileInputRemove />
                        </FileInputItem>
                    ))}
                </FileInputList>
                <div className="mbs-auto flex items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground">
                        {files.length === 0
                            ? "No files yet"
                            : `${files.length} ${files.length === 1 ? "file" : "files"}, ${formatBytes({ bytes: total, maximumFractionDigits: 1 })}`}
                    </p>
                    <Button
                        size="sm"
                        disabled={files.length === 0}
                        onClick={() => {
                            toasts.add({
                                title: "Report ready to send",
                                status: "success",
                            });
                        }}
                    >
                        <SendIcon aria-hidden="true" />
                        Send report
                    </Button>
                </div>
            </div>
        </div>
    );
}
