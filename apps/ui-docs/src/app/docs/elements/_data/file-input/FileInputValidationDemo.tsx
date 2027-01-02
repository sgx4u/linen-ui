"use client";

import { type JSX, useState } from "react";
import { CircleCheckIcon, CircleXIcon } from "lucide-react";

import {
    FileInput,
    FileInputDescription,
    FileInputIcon,
    FileInputTitle,
    type RejectedFileType,
} from "@/components/ui/file-input";

const MAXIMUM_SIZE = 1024 * 1024;
const MAXIMUM_FILES = 3;

const REASONS = {
    type: "It is not a picture.",
    "too-small": "It is empty.",
    "too-large": "It is larger than 1 MB.",
    "too-many": "There are 3 pictures already.",
};

export function FileInputValidationDemo(): JSX.Element {
    const [files, setFiles] = useState<readonly File[]>([]);
    const [rejected, setRejected] = useState<readonly RejectedFileType[]>([]);
    const taken = files.length > 0 ? "success" : "none";

    return (
        <div className="flex w-full max-w-md flex-col">
            <FileInput
                name="screenshots"
                accept="image/*"
                minSize={1}
                maxSize={MAXIMUM_SIZE}
                maxFiles={MAXIMUM_FILES}
                multiple
                value={files}
                state={rejected.length > 0 ? "danger" : taken}
                onValueChange={(added) => {
                    setFiles(added);
                    setRejected([]);
                }}
                onReject={setRejected}
            >
                <FileInputIcon />
                <FileInputTitle>Add up to 3 screenshots</FileInputTitle>
                <FileInputDescription>
                    Pictures only, 1 MB each. Try a wrong file too.
                </FileInputDescription>
            </FileInput>
            <div role="status">
                <ul className="mbs-3 flex flex-col gap-2 text-sm empty:hidden">
                    {files.map(({ name }, index) => (
                        <li key={`${name} ${index}`} className="flex gap-2">
                            <CircleCheckIcon
                                className="size-5 shrink-0 text-success-dark"
                                aria-hidden="true"
                            />
                            <span className="min-w-0 wrap-break-word">
                                {name} is added.
                            </span>
                        </li>
                    ))}
                    {rejected.map(({ file, problem }, index) => (
                        <li
                            key={`${file.name} ${index}`}
                            className="flex gap-2"
                        >
                            <CircleXIcon
                                className="size-5 shrink-0 text-danger-dark"
                                aria-hidden="true"
                            />
                            <span className="min-w-0 wrap-break-word">
                                {file.name} is not added. {REASONS[problem]}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
