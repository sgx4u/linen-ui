"use client";

import { type JSX, useState, useSyncExternalStore } from "react";
import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { URLS } from "@/constants/url.constant";

const WIDE = "(min-width: 48rem)";

/** Runs `onChange` when the window gets wide or narrow. */
function subscribe(onChange: () => void): () => void {
    const query = window.matchMedia(WIDE);
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
}

export function DrawerResponsiveDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const [page, setPage] = useState({
        title: "Release notes",
        about: "What is new in each version.",
    });
    const isWide = useSyncExternalStore(
        subscribe,
        () => window.matchMedia(WIDE).matches,
        () => true,
    );

    /** Opens or closes it. */
    function onOpenChange(next: boolean): void {
        // A new key, so the form starts with the saved words each time it opens.
        if (next) setOpening(opening + 1);
        setOpen(next);
    }

    const card = (
        <div className="flex w-full max-w-md items-center gap-2 rounded-xl border p-3">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/120.webp`}
                alt=""
                className="size-14 shrink-0 rounded-md object-cover"
            />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{page.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                    {page.about}
                </p>
            </div>
            <DialogTrigger variant="outline" size="sm">
                <PencilIcon aria-hidden="true" />
                Edit
            </DialogTrigger>
        </div>
    );
    const form = (
        <form
            key={opening}
            className="flex flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setPage({
                    title: String(data.get("title")),
                    about: String(data.get("about")),
                });
                setOpen(false);
            }}
        >
            <Input
                label="Title"
                name="title"
                required
                defaultValue={page.title}
            />
            <Textarea
                label="About"
                name="about"
                rows={3}
                defaultValue={page.about}
            />
            <Button type="submit">Save changes</Button>
        </form>
    );

    if (isWide) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                {card}
                <DialogContent>
                    <DialogTitle>Edit the page</DialogTitle>
                    <DialogDescription>
                        A Dialog on a wide screen. Make the window narrow for
                        the Drawer.
                    </DialogDescription>
                    <div className="mbs-3">{form}</div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            {card}
            <DrawerContent>
                <DrawerHeader>
                    <DialogTitle>Edit the page</DialogTitle>
                    <DialogDescription>
                        A Drawer on a narrow screen.
                    </DialogDescription>
                </DrawerHeader>
                <DrawerBody>{form}</DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
