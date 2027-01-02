"use client";

import { type JSX, useState } from "react";
import {
    CopyIcon,
    DownloadIcon,
    EllipsisIcon,
    HeartIcon,
    HeartOffIcon,
    LinkIcon,
    TrashIcon,
    Undo2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { key: "16", picture: 16, name: "Red maple leaves", liked: true },
    { key: "6", picture: 6, name: "Red flower at night", liked: false },
    { key: "98", picture: 98, name: "Set table", liked: false },
];

export function DropdownMenuCardsDemo(): JSX.Element {
    const [cards, setCards] = useState(PICTURES);

    if (cards.length === 0) {
        return (
            <Button variant="outline" onClick={() => setCards(PICTURES)}>
                <Undo2Icon aria-hidden="true" />
                Bring the pictures back
            </Button>
        );
    }

    return (
        <ul className="grid w-full max-w-2xl grid-cols-2 gap-4 mobile:grid-cols-3">
            {cards.map((card, index) => {
                const { key, picture, name, liked } = card;
                const src = `${URLS.IMAGE_URLS.NATURE}/${picture}.webp`;

                return (
                    <li key={key} className="rounded-xl border p-2">
                        <Image
                            src={src}
                            alt=""
                            className="aspect-4/3 w-full rounded-md object-cover"
                        />
                        <div className="mbs-2 flex items-center gap-2 ps-1">
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                {name}
                            </span>
                            {liked && (
                                <HeartIcon
                                    aria-label="Favorite"
                                    className="size-4 shrink-0 fill-current text-danger-dark"
                                />
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`Actions for ${name}`}
                                >
                                    <EllipsisIcon aria-hidden="true" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-52"
                                >
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            setCards(
                                                cards.map((item) =>
                                                    item === card
                                                        ? {
                                                              ...card,
                                                              liked: !liked,
                                                          }
                                                        : item,
                                                ),
                                            )
                                        }
                                    >
                                        {liked ? (
                                            <HeartOffIcon
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        ) : (
                                            <HeartIcon
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        {liked
                                            ? "Remove from favorites"
                                            : "Add to favorites"}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            setCards(
                                                cards.toSpliced(index + 1, 0, {
                                                    ...card,
                                                    key: crypto.randomUUID(),
                                                    name: `${name} copy`,
                                                }),
                                            )
                                        }
                                    >
                                        <CopyIcon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Duplicate
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onSelect={() => {
                                            void navigator.clipboard
                                                .writeText(
                                                    `${window.location.origin}${src}`,
                                                )
                                                .then(() => {
                                                    toasts.add({
                                                        title: "Link copied",
                                                        status: "success",
                                                    });
                                                });
                                        }}
                                    >
                                        <LinkIcon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Copy link
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <a href={src} download>
                                            <DownloadIcon
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Download
                                        </a>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        tone="danger"
                                        onSelect={() =>
                                            setCards(
                                                cards.filter(
                                                    (item) => item !== card,
                                                ),
                                            )
                                        }
                                    >
                                        <TrashIcon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
