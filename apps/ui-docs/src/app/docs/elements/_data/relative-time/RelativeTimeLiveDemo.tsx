"use client";

import { SaveIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { RelativeTime } from "@/components/ui/relative-time";

export function RelativeTimeLiveDemo(): JSX.Element {
    const [saved, setSaved] = useState(() => Date.now());

    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
                onClick={() => {
                    setSaved(Date.now());
                }}
            >
                <SaveIcon aria-hidden="true" />
                Save the page
            </Button>
            <p className="min-w-40 text-sm text-muted-foreground">
                Saved <RelativeTime date={saved} />
            </p>
        </div>
    );
}
