"use client";

import { type JSX, useState } from "react";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
    SignaturePadUndo,
} from "@/components/ui/signature-pad";

export function SignaturePadDefaultDemo(): JSX.Element {
    const [value, setValue] = useState<string | null>(null);
    const [approved, setApproved] = useState(false);

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
            <div>
                <h3 className="text-lg leading-6 font-semibold">
                    Approve the release of the docs site
                </h3>
                <p className="text-sm text-muted-foreground">
                    Sign as Code Reviewer to publish the new guides.
                </p>
            </div>
            <SignaturePad
                label="Your signature"
                value={value}
                onValueChange={(next) => {
                    setValue(next);
                    setApproved(false);
                }}
            >
                <SignaturePadArea />
                <div className="flex flex-wrap items-center gap-2">
                    <SignaturePadUndo />
                    <SignaturePadClear />
                    <Button
                        className="ms-auto"
                        disabled={value === null}
                        onClick={() => setApproved(true)}
                    >
                        <CheckIcon className="size-4" aria-hidden="true" />
                        {approved ? "Approved" : "Approve"}
                    </Button>
                </div>
            </SignaturePad>
        </div>
    );
}
