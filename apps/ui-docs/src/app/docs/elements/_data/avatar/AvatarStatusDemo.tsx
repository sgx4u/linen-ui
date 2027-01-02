import type { JSX } from "react";
import { CheckIcon } from "lucide-react";
import { cn } from "linen-ui";

import { IMAGES } from "@/constants/image.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/** The place of a mark on a round Avatar, with a ring that cuts it out. */
const MARK_CLASSES = "absolute end-0 flex items-center justify-center rounded-full ring-2 ring-background";

const TEAM = [
    {
        name: "Page Builder",
        image: IMAGES.USER[2],
        status: "Online",
        mark: (
            <span
                className={cn(MARK_CLASSES, "bottom-0 size-3.5 bg-success")}
            />
        ),
    },
    {
        name: "Theme Designer",
        image: IMAGES.USER[1],
        status: "Away",
        mark: (
            <span className={cn(MARK_CLASSES, "bottom-0 size-3.5 bg-warn")} />
        ),
    },
    {
        name: "Docs Writer",
        image: IMAGES.USER[4],
        status: "3 unread",
        mark: (
            <span
                aria-hidden="true"
                className={cn(
                    MARK_CLASSES,
                    "top-0 size-5 bg-danger text-xs font-medium text-danger-foreground",
                )}
            >
                3
            </span>
        ),
    },
    {
        name: "SGX4U",
        image: IMAGES.USER[0],
        status: "Verified",
        mark: (
            <span
                className={cn(
                    MARK_CLASSES,
                    "bottom-0 size-5 bg-primary text-primary-foreground",
                )}
            >
                <CheckIcon
                    aria-hidden="true"
                    className="size-3"
                    strokeWidth={3}
                />
            </span>
        ),
    },
];

export function AvatarStatusDemo(): JSX.Element {
    return (
        <ul className="flex flex-wrap items-start justify-center gap-4">
            {TEAM.map(({ name, image, status, mark }) => (
                <li key={name} className="flex flex-col items-center gap-1.5">
                    <span className="relative flex">
                        <Avatar size="lg" label={name}>
                            <AvatarImage src={image} alt={name} />
                            <AvatarFallback>{name}</AvatarFallback>
                        </Avatar>
                        {mark}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {status}
                    </span>
                </li>
            ))}
        </ul>
    );
}
