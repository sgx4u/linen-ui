import type { JSX } from "react";

import { Textarea } from "@/components/ui/textarea";

export function TextareaVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-3xl gap-4 tablet:grid-cols-3">
            <Textarea label="Outline" placeholder="What changed?" />
            <Textarea
                label="Filled"
                placeholder="Why did it change?"
                variant="filled"
            />
            <Textarea
                label="Ghost"
                placeholder="Anything else?"
                variant="ghost"
            />
        </div>
    );
}
