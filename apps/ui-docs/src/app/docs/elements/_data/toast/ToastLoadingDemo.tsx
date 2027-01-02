"use client";

import { RocketIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { type ToastInputType, toasts } from "@/components/ui/toast";

const STEPS: readonly ToastInputType[] = [
    { title: "Running the checks", description: "Step 1 of 3" },
    { title: "Building the docs", description: "Step 2 of 3" },
    { title: "Sending the files", description: "Step 3 of 3" },
];

/** Waits a moment, as the real work would. */
function wait(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 1500);
    });
}

export function ToastLoadingDemo(): JSX.Element {
    const [busy, setBusy] = useState(false);

    /** Goes through the steps in one message. */
    async function publish(): Promise<void> {
        setBusy(true);
        const id = toasts.add({ title: "Starting", status: "pending" });
        for (const step of STEPS) {
            toasts.update(id, step);
            await wait();
        }
        toasts.update(id, {
            title: "The docs are live",
            description: "Every step is done.",
            status: "success",
        });
        setBusy(false);
    }

    return (
        <div className="flex justify-center">
            <Button
                disabled={busy}
                focusableWhenDisabled
                onClick={() => {
                    // The Button does not wait: the message shows the work.
                    void publish();
                }}
            >
                <RocketIcon aria-hidden="true" />
                Publish the docs
            </Button>
        </div>
    );
}
