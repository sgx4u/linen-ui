import type { JSX } from "react";

import { Textarea } from "@/components/ui/textarea";

const words = "Type here to see what this field does. Add a few more lines, and compare it with the ones beside it.";

export function TextareaResizeDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl items-start gap-4 mobile:grid-cols-2">
            <Textarea label="Grows with the text" defaultValue={words} />
            <Textarea
                label="Grows up to a limit"
                defaultValue={words}
                className="max-h-32"
            />
            <Textarea
                label="Drag the corner"
                defaultValue={words}
                resize="vertical"
            />
            <Textarea
                label="Always the same"
                defaultValue={words}
                resize="none"
            />
        </div>
    );
}
