"use client";

import type { JSX } from "react";
import { CopyIcon, Link2Icon } from "lucide-react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DrawerModule } from "@/components/ui/drawer-module";
import { Image } from "@/components/ui/image";
import { SelectModule } from "@/components/ui/select-module";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const PEOPLE = [
    { name: "SGX4U", detail: "Owns the page", picture: 13, role: "Owner" },
    {
        name: "Theme Designer",
        detail: "Picks the colors",
        picture: 88,
        role: "Editor",
    },
    {
        name: "Docs Writer",
        detail: "Writes the guides",
        picture: 91,
        role: "Viewer",
    },
];

export function DrawerModuleDemo(): JSX.Element {
    return (
        <DrawerModule
            side="right"
            triggerLabel="Share the page"
            title="Share the page"
            description="Send the link, or choose who can edit."
            footer={
                <Button
                    onClick={() => {
                        void navigator.clipboard
                            .writeText(`${window.location.origin}/docs/styling`)
                            .then(() => {
                                toasts.add({
                                    title: "Link copied",
                                    status: "success",
                                });
                            });
                    }}
                >
                    <CopyIcon aria-hidden="true" />
                    Copy link
                </Button>
            }
        >
            <div className="overflow-hidden rounded-xl border">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/37.webp`}
                    alt="Dark red rose"
                    className="aspect-video w-full object-cover"
                />
                <div className="p-3">
                    <p className="text-sm font-semibold">Styling</p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Link2Icon className="size-3.5" aria-hidden="true" />
                        linen-ui.com/docs/styling
                    </p>
                </div>
            </div>

            <div className="mbs-6 flex items-center justify-between gap-2 text-sm font-medium">
                Anyone with the link
                <SelectModule
                    size="sm"
                    className="w-32"
                    aria-label="What anyone with the link can do"
                    defaultValue="Can read"
                    options={["Can read", "Can comment", "No access"]}
                />
            </div>

            <h3 className="mbs-6 text-xs font-medium">People with access</h3>
            <ul className="mbs-1.5 space-y-2">
                {PEOPLE.map(({ name, detail, picture, role }) => (
                    <li key={name} className="flex items-center gap-2">
                        <AvatarModule
                            name={name}
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {detail}
                            </p>
                        </div>
                        <Badge variant="muted-outline">{role}</Badge>
                    </li>
                ))}
            </ul>
        </DrawerModule>
    );
}
