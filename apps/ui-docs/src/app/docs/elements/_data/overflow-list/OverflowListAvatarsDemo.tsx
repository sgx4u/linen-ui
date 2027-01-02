"use client";

import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OverflowList } from "@/components/ui/overflow-list";

const ROLES = [
    { name: "Theme Designer", picture: 128 },
    { name: "Docs Writer", picture: 82 },
    { name: "Page Builder", picture: 112 },
    { name: "Code Reviewer", picture: 116 },
    { name: "SGX4U", picture: 122 },
    { name: "Release Manager", picture: 114 },
    { name: "Translator", picture: 36 },
    { name: "Tester", picture: 22 },
];

export function OverflowListAvatarsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-64">
            <OverflowList
                gap="xs"
                items={ROLES}
                getKey={({ name }) => name}
                labels={{
                    more: (count) => `Show ${count} more people`,
                    panel: "More people",
                }}
                moreProps={{
                    variant: "muted-light",
                    size: "icon",
                    className: "rounded-full text-xs",
                }}
                renderItem={({ name, picture }) => (
                    <Avatar label={name}>
                        <AvatarImage
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                            alt={name}
                        />
                        <AvatarFallback>{name}</AvatarFallback>
                    </Avatar>
                )}
                renderOverflow={(roles) => (
                    <ul className="m-0 flex list-none flex-col gap-2 ps-0">
                        {roles.map(({ name, picture }) => (
                            <li
                                key={name}
                                className="flex items-center gap-2 text-sm"
                            >
                                <Avatar size="sm">
                                    <AvatarImage
                                        src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                                        alt=""
                                    />
                                    <AvatarFallback>{name}</AvatarFallback>
                                </Avatar>
                                {name}
                            </li>
                        ))}
                    </ul>
                )}
            />
        </div>
    );
}
