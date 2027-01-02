"use client";

import { type JSX, useState } from "react";
import { ImageIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import {
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SelectModule } from "@/components/ui/select-module";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const COVERS = [
    { id: 99, alt: "Lights of cars on a highway at dusk" },
    { id: 31, alt: "Pink roses along a garden fence" },
    { id: 125, alt: "A row of pines in white fog" },
    { id: 4, alt: "A metal music note on sheet music" },
];

const OPTIONS = [
    { name: "Show in the search", use: "Readers can find it by its title" },
    { name: "Ask for a review", use: "The Code Reviewer gets a message" },
];

export function SheetVariantsDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [cover, setCover] = useState(0);
    const { id, alt } = COVERS[cover % COVERS.length] ?? COVERS[0]!;
    const close = (): void => setOpen(false);

    return (
        // Escape and a press outside are ignored: only its buttons close it.
        <Sheet open={open} onOpenChange={(next) => next && setOpen(true)}>
            <DialogTrigger>Write a docs page</DialogTrigger>
            <SheetContent
                size="lg"
                padding="none"
                className="flex-col open:flex"
            >
                <header className="border-b p-6">
                    <DialogTitle>New docs page</DialogTitle>
                    <DialogDescription>
                        Escape and a press outside do nothing, so your text is
                        safe.
                    </DialogDescription>
                </header>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
                    <div className="relative overflow-hidden rounded-xl">
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                            alt={alt}
                            className="h-40 w-full object-cover"
                        />
                        <Button
                            size="sm"
                            className="absolute inset-e-3 bottom-3 bg-light text-dark hover:bg-light hover:brightness-95"
                            onClick={() => setCover(cover + 1)}
                        >
                            <ImageIcon aria-hidden="true" />
                            Next picture
                        </Button>
                    </div>
                    <Input label="Title" placeholder="How to add a theme" />
                    <div className="grid gap-4 mobile:grid-cols-2">
                        <SelectModule
                            label="Part of the docs"
                            defaultValue="Styling"
                            options={["Installation", "Styling", "Commands"]}
                        />
                        <SelectModule
                            label="Written by"
                            defaultValue="Docs Writer"
                            options={[
                                "Docs Writer",
                                "Theme Designer",
                                "Page Builder",
                            ]}
                        />
                    </div>
                    <Textarea
                        label="Short description"
                        rows={2}
                        placeholder="One or two lines for the search"
                    />
                    <Textarea
                        label="Text"
                        rows={7}
                        placeholder="Write the first lines"
                    />
                    <ul className="divide-y divide-border border-y">
                        {OPTIONS.map(({ name, use }) => (
                            <li
                                key={name}
                                className="flex items-center justify-between gap-2 py-3 text-sm"
                            >
                                <span>
                                    <span className="block font-medium">
                                        {name}
                                    </span>
                                    <span className="block text-muted-foreground">
                                        {use}
                                    </span>
                                </span>
                                <Switch aria-label={name} defaultChecked />
                            </li>
                        ))}
                    </ul>
                </div>

                <footer className="flex justify-end gap-2 border-t p-6">
                    <Button variant="outline" onClick={close}>
                        Cancel
                    </Button>
                    <Button onClick={close}>Save page</Button>
                </footer>
            </SheetContent>
        </Sheet>
    );
}
