"use client";

import { type JSX, useState } from "react";
import { SlidersHorizontalIcon } from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const GUIDES = [
    {
        name: "Dark mode",
        about: "One theme, two looks",
        minutes: 6,
        picture: 128,
    },
    {
        name: "Color variables",
        about: "Change them in one file",
        minutes: 4,
        picture: 87,
    },
    {
        name: "Add a component",
        about: "From command to page",
        minutes: 7,
        picture: 112,
    },
    {
        name: "Right to left",
        about: "For Arabic and Hebrew",
        minutes: 3,
        picture: 106,
    },
];

const START = { pictures: true, about: true, time: false, sort: "name" };

export function DropdownMenuChoicesDemo(): JSX.Element {
    const [view, setView] = useState(START);
    const guides = GUIDES.toSorted((first, second) =>
        view.sort === "name"
            ? first.name.localeCompare(second.name)
            : first.minutes - second.minutes,
    );

    return (
        <div className="w-full max-w-md rounded-xl border">
            <div className="flex items-center justify-between gap-2 border-b p-3">
                <p className="text-sm font-semibold">Guides</p>
                <DropdownMenu>
                    <DropdownMenuTrigger variant="outline" size="sm">
                        <SlidersHorizontalIcon aria-hidden="true" />
                        View
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuLabel>Show</DropdownMenuLabel>
                        <DropdownMenuCheckboxItem
                            checked={view.pictures}
                            onCheckedChange={(pictures) =>
                                setView({ ...view, pictures })
                            }
                        >
                            Pictures
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                            checked={view.about}
                            onCheckedChange={(about) =>
                                setView({ ...view, about })
                            }
                        >
                            Description
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                            checked={view.time}
                            onCheckedChange={(time) =>
                                setView({ ...view, time })
                            }
                        >
                            Reading time
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuRadioGroup
                            value={view.sort}
                            onValueChange={(sort) => setView({ ...view, sort })}
                        >
                            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                            <DropdownMenuRadioItem value="name">
                                Name
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="time">
                                Shortest first
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setView(START)}>
                            Reset the view
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <ul className="p-1">
                {guides.map(({ name, about, minutes, picture }) => (
                    <li
                        key={name}
                        className="flex min-h-14 items-center gap-2 px-2 py-1"
                    >
                        {view.pictures && (
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                                alt=""
                                className="size-10 shrink-0 rounded-md object-cover"
                            />
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {name}
                            </p>
                            {view.about && (
                                <p className="truncate text-xs text-muted-foreground">
                                    {about}
                                </p>
                            )}
                        </div>
                        {view.time && (
                            <span className="text-xs text-muted-foreground">
                                {minutes} min
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
