"use client";

import { type JSX, useState } from "react";
import { CheckIcon, ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { id: 89, name: "Hall of lights" },
    { id: 23, name: "Purple lilac" },
    { id: 17, name: "Dark green leaves" },
    { id: 22, name: "Clouds of color" },
    { id: 28, name: "Butterfly on marigolds" },
    { id: 72, name: "Hexagons over a bay" },
    { id: 146, name: "Sun behind a tree" },
    { id: 107, name: "Tower in a pink sky" },
    { id: 7, name: "Red rose" },
];

export function DialogPickerDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [cover, setCover] = useState(PICTURES[0]!);
    const [chosen, setChosen] = useState(cover);

    return (
        <div className="relative w-full max-w-md overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${cover.id}.webp`}
                alt={cover.name}
                className="aspect-video w-full object-cover"
            />
            <Dialog
                open={open}
                onOpenChange={(next) => {
                    setOpen(next);
                    if (next) setChosen(cover);
                }}
            >
                <DialogTrigger
                    size="sm"
                    className="absolute inset-e-3 bottom-3 bg-light text-dark hover:bg-light hover:brightness-95"
                >
                    <ImageIcon aria-hidden="true" />
                    Change cover
                </DialogTrigger>
                <DialogContent
                    size="lg"
                    className="max-h-[calc(100dvh-2rem)] flex-col overflow-hidden open:flex"
                >
                    <DialogTitle className="pe-8">Choose a cover</DialogTitle>
                    <DialogDescription>
                        It is shown at the top of your home page.
                    </DialogDescription>
                    <div
                        role="group"
                        aria-label="Pictures"
                        className="-mx-6 mbs-3 grid min-h-0 flex-1 grid-cols-2 gap-4 overflow-y-auto px-6 py-2 mobile:grid-cols-3"
                    >
                        {PICTURES.map((picture) => (
                            <button
                                key={picture.id}
                                type="button"
                                aria-label={picture.name}
                                aria-pressed={picture.id === chosen.id}
                                className="group relative aspect-video cursor-pointer rounded-md ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-primary"
                                onClick={() => setChosen(picture)}
                            >
                                <Image
                                    src={`${URLS.IMAGE_URLS.NATURE}/${picture.id}.webp`}
                                    alt=""
                                    className="size-full rounded-md object-cover"
                                />
                                <span className="absolute inset-e-2 top-2 hidden size-5 items-center justify-center rounded-full bg-light text-dark group-aria-pressed:flex">
                                    <CheckIcon
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="mbs-4 flex flex-wrap items-center justify-end gap-2">
                        <DialogClose variant="ghost">Cancel</DialogClose>
                        <Button
                            onClick={() => {
                                setCover(chosen);
                                setOpen(false);
                            }}
                        >
                            Use this picture
                        </Button>
                    </div>
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        className="absolute inset-e-3 top-3"
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
