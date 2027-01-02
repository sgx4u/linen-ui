"use client";

import { type JSX, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
    FileInput,
    FileInputDescription,
    FileInputIcon,
    FileInputTitle,
} from "@/components/ui/file-input";

export function FileInputDisabledDemo(): JSX.Element {
    const [isAllowed, setIsAllowed] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Checkbox
                label="I may share these pictures"
                checked={isAllowed}
                onCheckedChange={(checked) => setIsAllowed(checked === true)}
            />
            <FileInput
                name="shared-pictures"
                accept="image/*"
                multiple
                disabled={!isAllowed}
            >
                <FileInputIcon />
                <FileInputTitle>Add pictures to the gallery</FileInputTitle>
                <FileInputDescription>
                    {isAllowed
                        ? "Drop them here, or press to choose"
                        : "Check the box above first"}
                </FileInputDescription>
            </FileInput>
        </div>
    );
}
