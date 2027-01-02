"use client";

import { type JSX, useEffect, useState } from "react";
import { CheckIcon, LinkIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { PopoverModule } from "@/components/ui/popover-module";
import { SelectModule } from "@/components/ui/select-module";

const PEOPLE = [
    { name: "Theme Designer", image: IMAGES.USER[1], access: "Edit" },
    { name: "Docs Writer", image: IMAGES.USER[2], access: "Comment" },
    { name: "Page Builder", image: IMAGES.USER[3], access: "View" },
];

export function PopoverModuleDemo(): JSX.Element {
    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        if (!isCopied) return undefined;
        const timer = setTimeout(() => setIsCopied(false), 2000);

        return () => clearTimeout(timer);
    }, [isCopied]);

    return (
        <PopoverModule
            triggerLabel="Share"
            title="Share this docs page"
            description="Choose what each person can do with it."
            contentProps={{ className: "w-88" }}
        >
            <ul className="space-y-2">
                {PEOPLE.map(({ name, image, access }) => (
                    <li key={name} className="flex items-center gap-2">
                        <AvatarModule
                            name={name}
                            src={image}
                            size="sm"
                            aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate text-sm">
                            {name}
                        </span>
                        <SelectModule
                            size="sm"
                            className="w-27 mobile:w-36"
                            aria-label={`What ${name} can do`}
                            defaultValue={access}
                            options={["Edit", "Comment", "View"]}
                        />
                    </li>
                ))}
            </ul>
            <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={async () => {
                    await navigator.clipboard.writeText(window.location.href);
                    setIsCopied(true);
                }}
            >
                {isCopied ? (
                    <CheckIcon aria-hidden="true" />
                ) : (
                    <LinkIcon aria-hidden="true" />
                )}
                {isCopied ? "Copied" : "Copy link"}
            </Button>
        </PopoverModule>
    );
}
