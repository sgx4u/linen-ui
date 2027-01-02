"use client";

import { WifiIcon, WifiOffIcon } from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { toastPromise } from "@/components/ui/toast";

/** Stands in for a request that takes a moment. */
function update(online: boolean): Promise<void> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (online) resolve();
            else reject(new Error("No connection"));
        }, 1800);
    });
}

/** Shows one message for the whole request. */
async function updateElements(online: boolean): Promise<void> {
    try {
        await toastPromise(update(online), {
            pending: "Updating your elements...",
            success: "Your elements are up to date",
            danger: "Not updated, there is no connection",
        });
    } catch {
        // The message already says that it failed.
    }
}

export function ToastPromiseDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => updateElements(true)}>
                <WifiIcon aria-hidden="true" />
                Update
            </Button>
            <Button variant="outline" onClick={() => updateElements(false)}>
                <WifiOffIcon aria-hidden="true" />
                Update offline
            </Button>
        </div>
    );
}
