"use client";

import { type JSX, useId } from "react";

import { CodeBlockModule } from "@/components/ui/code-block-module";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/constants/image.constant";

type CommandTabsPropsType = {
    /** What the command does, for a screen reader. Each on a page has its own. */
    label: string;
    /** The command to type, by the name of its package manager. */
    commands: Record<string, string>;
};

/** Renders one command for each package manager, with a button that copies it. */
export function CommandTabs({
    label,
    commands,
}: CommandTabsPropsType): JSX.Element {
    const labelId = useId();

    return (
        <div className="relative mbs-3">
            <span id={labelId} hidden>
                {label}
            </span>
            <CodeBlockModule
                filesLabel="Package manager"
                files={Object.entries(commands).map(([name, code]) => ({
                    name,
                    code,
                    language: "bash",
                    icon: null,
                }))}
                codeProps={{
                    "aria-labelledby": labelId,
                    controls: "copy",
                    defaultWrapped: true,
                }}
                className="*:data-[slot=code-block-header]:ps-11"
            />
            {/* It lies in the room that the header leaves before the first tab. */}
            <Image
                src={IMAGES.ICON.TERMINAL}
                alt=""
                className="pointer-events-none absolute start-3.5 top-4 h-4 w-auto rounded-none"
            />
        </div>
    );
}
