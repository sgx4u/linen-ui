import type { JSX } from "react";
import {
    BlocksIcon,
    CopyIcon,
    FolderInputIcon,
    FolderOpenIcon,
    LinkIcon,
    PencilIcon,
    StarIcon,
    TrashIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";

/** A folder with two pictures in it, which come up as it is pointed at. */
function Folder(): JSX.Element {
    return (
        <span aria-hidden="true" className="relative block h-24 w-32">
            <span className="absolute top-2 left-0 h-6 w-14 rounded-t-md bg-secondary" />
            <span className="absolute inset-x-0 top-5 bottom-3 rounded-xl rounded-tl-none bg-secondary" />
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/31.webp`}
                alt=""
                className="absolute top-2 left-4 h-16 w-14 -rotate-6 rounded-md border-2 border-background transition-transform group-hover:-translate-y-2 group-data-[state=open]:-translate-y-2 motion-reduce:transition-none"
            />
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/30.webp`}
                alt=""
                className="absolute top-1 right-4 h-16 w-14 rotate-6 rounded-md border-2 border-background transition-transform group-hover:-translate-y-3 group-data-[state=open]:-translate-y-3 motion-reduce:transition-none"
            />
            <span className="absolute inset-x-0 bottom-0 flex h-14 items-end justify-end rounded-xl border-t border-background bg-secondary-light p-2.5 text-secondary-dark shadow-md">
                <BlocksIcon className="size-5" />
            </span>
        </span>
    );
}

export function ContextMenuEffectsDemo(): JSX.Element {
    return (
        <ContextMenu>
            <ContextMenuTrigger
                tabIndex={0}
                role="group"
                aria-label="Folder components"
                className="group flex w-48 flex-col items-center gap-1.5 rounded-xl p-6 text-sm font-medium hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-primary data-[state=open]:bg-muted-accent"
            >
                <Folder />
                components
            </ContextMenuTrigger>
            <ContextMenuContent
                aria-label="Folder"
                effects={["stagger"]}
                className="w-52"
            >
                <DropdownMenuItem>
                    <FolderOpenIcon className="size-4" />
                    Open
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <PencilIcon className="size-4" />
                    Rename
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <CopyIcon className="size-4" />
                    Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <FolderInputIcon className="size-4" />
                    Move to a folder
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <LinkIcon className="size-4" />
                    Copy the path
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <StarIcon className="size-4" />
                    Add to favorites
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem tone="danger">
                    <TrashIcon className="size-4" />
                    Delete
                </DropdownMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}
