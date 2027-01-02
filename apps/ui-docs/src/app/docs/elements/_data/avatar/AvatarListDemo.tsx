import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const REVIEWS = [
    {
        name: "Theme Designer",
        image: IMAGES.USER[1],
        note: "The dark colors read well now",
        state: "Approved",
        variant: "success-light",
    },
    {
        name: "Docs Writer",
        image: IMAGES.USER[4],
        note: "Add an example with a status",
        state: "Changes",
        variant: "warn-light",
    },
    {
        name: "Code Reviewer",
        image: undefined,
        note: "Has not opened it yet",
        state: "Waiting",
        variant: "muted",
    },
] as const;

export function AvatarListDemo(): JSX.Element {
    return (
        <ul
            aria-label="Reviews of the Avatar page"
            className="mx-auto w-full max-w-md space-y-4"
        >
            {REVIEWS.map(({ name, image, note, state, variant }) => (
                <li key={name} className="flex items-center gap-2">
                    <Avatar label={name}>
                        <AvatarImage src={image} alt={name} />
                        <AvatarFallback>{name}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                            {note}
                        </p>
                    </div>
                    <Badge variant={variant}>{state}</Badge>
                </li>
            ))}
        </ul>
    );
}
