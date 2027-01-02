import type { JSX } from "react";
import {
    ContrastIcon,
    DownloadIcon,
    FlipHorizontal2Icon,
    LinkIcon,
    RotateCwIcon,
} from "lucide-react";

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { Cursor, FLOAT_SHADOW, Live, nature, Plane, Scene } from "../frame";

function Picture(): JSX.Element {
    return (
        <ContextMenu>
            <ContextMenuTrigger className="relative block h-screen w-screen">
                <Image
                    src={nature(71)}
                    alt=""
                    className="size-full object-cover"
                />
                {/* Where the menu is asked for. */}
                <span id="spot" className="absolute top-8 left-36 size-px" />
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="Picture actions" className="w-60">
                <DropdownMenuItem hint={<KeyboardShortcut keys="shift+f" />}>
                    <FlipHorizontal2Icon className="size-4" />
                    Flip
                </DropdownMenuItem>
                <DropdownMenuItem hint={<KeyboardShortcut keys="shift+r" />}>
                    <RotateCwIcon className="size-4" />
                    Turn around
                </DropdownMenuItem>
                <DropdownMenuCheckboxItem checked>
                    <ContrastIcon className="size-4" />
                    Black and white
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <LinkIcon className="size-4" />
                    Copy the link
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <DownloadIcon className="size-4" />
                    Download
                </DropdownMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}

export const live = { picture: Picture };

export const actions = [
    { type: "rightClick", target: "#spot", live: "picture" },
    { type: "hover", target: "[role=menuitem] >> nth=0", live: "picture" },
] as const;

export default function ContextMenuScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={8} pattern="dots">
            <Plane x={600} y={338} scale={2.15}>
                <div className={`overflow-hidden rounded-2xl ${FLOAT_SHADOW}`}>
                    <Live name="picture" width={440} height={300} />
                </div>
            </Plane>
            <Cursor x={760} y={126} />
        </Scene>
    );
}
