"use client";

import { type JSX, useState } from "react";
import { CheckIcon, PaletteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const COVERS = [
    { id: 109, name: "Golden lantern" },
    { id: 36, name: "Flowers in a vase" },
    { id: 104, name: "Guitar strings" },
    { id: 113, name: "Desk with a laptop" },
    { id: 32, name: "Cherry blossom" },
    { id: 99, name: "Highway at dusk" },
];
const COLORS = ["primary", "secondary", "success", "danger"] as const;
const STYLES = [
    { name: "Solid", value: "" },
    { name: "Light", value: "-light" },
    { name: "Outline", value: "-outline" },
] as const;

type CardType = {
    cover: number;
    title: string;
    label: string;
    color: (typeof COLORS)[number];
    style: (typeof STYLES)[number]["value"];
};

const START: CardType = {
    cover: 109,
    title: "Start with one component",
    label: "Read the guide",
    color: "secondary",
    style: "",
};

function GuideCard({ card }: { card: CardType }): JSX.Element {
    return (
        <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-background">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${card.cover}.webp`}
                alt=""
                className="h-20 w-full object-cover mobile:h-36"
            />
            <div className="p-6">
                <p className="truncate text-lg leading-6 font-semibold">
                    {card.title || "Title"}
                </p>
                <p className="text-sm text-muted-foreground">
                    Add it to your project, then change it.
                </p>
                <Button
                    className="mbs-3 max-w-full"
                    variant={`${card.color}${card.style}`}
                >
                    {card.label || "Button"}
                </Button>
            </div>
        </div>
    );
}

export function DrawerDefaultDemo(): JSX.Element {
    const [saved, setSaved] = useState(START);
    const [draft, setDraft] = useState(START);
    const change = (part: Partial<CardType>): void =>
        setDraft({ ...draft, ...part });

    return (
        <Drawer onOpenChange={(open) => open && setDraft(saved)}>
            <div className="flex w-full flex-col items-center gap-3">
                <GuideCard card={saved} />
                <DialogTrigger>
                    <PaletteIcon aria-hidden="true" />
                    Design this card
                </DialogTrigger>
            </div>
            <DrawerContent>
                <DrawerHeader className="mx-auto w-full max-w-5xl">
                    <DialogTitle>Design the card</DialogTitle>
                    <DialogDescription>
                        You see each change right away.
                    </DialogDescription>
                </DrawerHeader>
                <DrawerBody>
                    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 py-1 tablet:grid-cols-2">
                        <div className="flex items-center justify-center rounded-xl bg-muted-accent p-3 mobile:p-6">
                            <GuideCard card={draft} />
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <p className="text-sm font-medium">Cover</p>
                                <div
                                    role="group"
                                    aria-label="Cover"
                                    className="grid grid-cols-3 gap-4 mobile:grid-cols-6 tablet:grid-cols-3 laptop:grid-cols-6"
                                >
                                    {COVERS.map(({ id, name }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            aria-label={name}
                                            aria-pressed={id === draft.cover}
                                            className="group relative aspect-4/3 cursor-pointer rounded-md ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-primary"
                                            onClick={() =>
                                                change({ cover: id })
                                            }
                                        >
                                            <Image
                                                src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                                alt=""
                                                className="size-full rounded-md object-cover"
                                            />
                                            <span className="absolute inset-e-1 top-1 hidden size-4 items-center justify-center rounded-full bg-light text-dark group-aria-pressed:flex">
                                                <CheckIcon
                                                    aria-hidden="true"
                                                    className="size-3"
                                                />
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-4 mobile:grid-cols-2">
                                <Input
                                    label="Title"
                                    maxLength={40}
                                    value={draft.title}
                                    onChange={(event) =>
                                        change({
                                            title: event.currentTarget.value,
                                        })
                                    }
                                />
                                <Input
                                    label="Button label"
                                    maxLength={24}
                                    value={draft.label}
                                    onChange={(event) =>
                                        change({
                                            label: event.currentTarget.value,
                                        })
                                    }
                                />
                                <div className="space-y-1.5">
                                    <p className="text-sm font-medium">
                                        Button color
                                    </p>
                                    <div
                                        role="group"
                                        aria-label="Button color"
                                        className="flex h-10 items-center gap-2"
                                    >
                                        {COLORS.map((color) => (
                                            <Button
                                                key={color}
                                                variant={color}
                                                size="icon-xs"
                                                aria-label={color}
                                                aria-pressed={
                                                    color === draft.color
                                                }
                                                className="rounded-full ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-primary"
                                                onClick={() =>
                                                    change({ color })
                                                }
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-sm font-medium">
                                        Button style
                                    </p>
                                    <ToggleGroup
                                        label="Button style"
                                        size="md"
                                        value={[draft.style || "solid"]}
                                        onValueChange={([chosen]) => {
                                            const style = STYLES.find(
                                                ({ value }) =>
                                                    (value || "solid") ===
                                                    chosen,
                                            );
                                            if (style) {
                                                change({ style: style.value });
                                            }
                                        }}
                                    >
                                        {STYLES.map(({ name, value }) => (
                                            <ToggleGroupItem
                                                key={name}
                                                value={value || "solid"}
                                            >
                                                {name}
                                            </ToggleGroupItem>
                                        ))}
                                    </ToggleGroup>
                                </div>
                            </div>
                        </div>
                    </div>
                </DrawerBody>
                <DrawerFooter className="mx-auto w-full max-w-5xl mobile:flex-row mobile:justify-end">
                    <Button
                        variant="ghost"
                        className="me-auto max-mobile:hidden"
                        onClick={() => setDraft(START)}
                    >
                        Start again
                    </Button>
                    <DialogClose
                        variant="outline"
                        className="max-mobile:order-last"
                    >
                        Cancel
                    </DialogClose>
                    <DialogClose onClick={() => setSaved(draft)}>
                        Save the card
                    </DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
