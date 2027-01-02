import type { JSX } from "react";

import { Input } from "@/components/ui/input";

export function InputLockedDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            <div className="space-y-1.5">
                <Input
                    label="Project id"
                    name="input-read-only"
                    readOnly
                    variant="filled"
                    defaultValue="my-docs-site"
                    aria-describedby="input-read-only-text"
                />
                <p
                    id="input-read-only-text"
                    className="text-sm text-muted-foreground"
                >
                    Read only. You can still copy it.
                </p>
            </div>
            <div className="space-y-1.5">
                <Input
                    label="Your own domain"
                    name="input-disabled"
                    disabled
                    placeholder="docs.example.com"
                    aria-describedby="input-disabled-text"
                />
                <p
                    id="input-disabled-text"
                    className="text-sm text-muted-foreground"
                >
                    Disabled until the first page is published.
                </p>
            </div>
        </div>
    );
}
