import type { JSX } from "react";
import {
    BoldIcon,
    ItalicIcon,
    LinkIcon,
    ListIcon,
    ListOrderedIcon,
    UnderlineIcon,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";

export function SeparatorVerticalDemo(): JSX.Element {
    return (
        <div
            role="group"
            aria-label="Text style"
            className="flex items-center gap-1 rounded-xl border p-1"
        >
            <Toggle size="icon-sm" aria-label="Bold" defaultPressed>
                <BoldIcon aria-hidden="true" />
            </Toggle>
            <Toggle size="icon-sm" aria-label="Italic">
                <ItalicIcon aria-hidden="true" />
            </Toggle>
            <Toggle size="icon-sm" aria-label="Underline">
                <UnderlineIcon aria-hidden="true" />
            </Toggle>
            <Separator orientation="vertical" className="mx-1 my-1.5 min-h-0" />
            <Toggle size="icon-sm" aria-label="Bullet list">
                <ListIcon aria-hidden="true" />
            </Toggle>
            <Toggle size="icon-sm" aria-label="Numbered list">
                <ListOrderedIcon aria-hidden="true" />
            </Toggle>
            <Separator orientation="vertical" className="mx-1 my-1.5 min-h-0" />
            <Toggle size="icon-sm" aria-label="Link">
                <LinkIcon aria-hidden="true" />
            </Toggle>
        </div>
    );
}
