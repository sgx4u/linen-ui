"use client";

import { type JSX, type ReactNode, useState } from "react";
import { CheckIcon, RefreshCwIcon, SaveIcon, UploadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";

type StateType = "ready" | "busy" | "done";

/** Stands for real work, such as a request. */
function work(time: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, time);
    });
}

function WorkButton({
    icon,
    words,
    variant,
}: {
    readonly icon: ReactNode;
    readonly words: Readonly<Record<StateType, string>>;
    readonly variant: "primary" | "outline";
}): JSX.Element {
    const [state, setState] = useState<StateType>("ready");

    return (
        <Button
            variant={variant}
            className="max-[23rem]:px-2"
            busyLabel={words.busy}
            // A second press is blocked until this is finished.
            onClick={async () => {
                setState("busy");
                await work(2000);
                setState("done");
                await work(1500);
                setState("ready");
            }}
        >
            {state === "busy" && <Loader label="" className="size-4" />}
            {state === "done" && <CheckIcon aria-hidden="true" />}
            {state === "ready" && icon}
            {words[state]}
        </Button>
    );
}

export function LoaderButtonsDemo(): JSX.Element {
    const [isBusy, setIsBusy] = useState(false);

    return (
        <div className="flex items-center justify-center gap-2">
            <WorkButton
                variant="primary"
                icon={<SaveIcon aria-hidden="true" />}
                words={{ ready: "Save", busy: "Saving", done: "Saved" }}
            />
            <WorkButton
                variant="outline"
                icon={<UploadIcon aria-hidden="true" />}
                words={{
                    ready: "Upload",
                    busy: "Uploading",
                    done: "Uploaded",
                }}
            />
            <Button
                variant="outline"
                size="icon"
                aria-label="Check for updates"
                busyLabel="Checking for updates"
                onClick={async () => {
                    setIsBusy(true);
                    await work(2000);
                    setIsBusy(false);
                }}
            >
                {isBusy ? (
                    <Loader variant="spokes" label="" className="size-4" />
                ) : (
                    <RefreshCwIcon aria-hidden="true" />
                )}
            </Button>
        </div>
    );
}
