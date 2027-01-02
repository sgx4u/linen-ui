import type { JSX } from "react";
import { ArrowRightIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ButtonDefaultDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button>
                Get started
                <ArrowRightIcon aria-hidden="true" />
            </Button>
            <Button variant="outline">Browse components</Button>
            <Button
                variant="outline"
                size="icon"
                aria-label="Copy the install command"
            >
                <CopyIcon aria-hidden="true" />
            </Button>
        </div>
    );
}
