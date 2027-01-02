"use client";

import { type JSX, useRef, useState } from "react";
import { ImagePlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    FileInput,
    FileInputDescription,
    FileInputTitle,
} from "@/components/ui/file-input";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

type PictureType = {
    readonly name: string;
    readonly url: string;
};

const START: readonly PictureType[] = [
    {
        name: "white-quince-blossom.webp",
        url: `${URLS.IMAGE_URLS.NATURE}/29.webp`,
    },
    { name: "stadium-at-night.webp", url: `${URLS.IMAGE_URLS.NATURE}/69.webp` },
    { name: "grape-hyacinth.webp", url: `${URLS.IMAGE_URLS.NATURE}/148.webp` },
    {
        name: "young-plant-in-the-sun.webp",
        url: `${URLS.IMAGE_URLS.NATURE}/43.webp`,
    },
];

const MAXIMUM_SIZE = 5 * 1024 * 1024;

export function FileInputDefaultDemo(): JSX.Element {
    const field = useRef<HTMLLabelElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const [pictures, setPictures] = useState(START);
    const [message, setMessage] = useState("");

    function addPictures(files: readonly File[]): void {
        const added = files.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }));
        setPictures([...added, ...pictures]);
        setMessage("");
    }

    function removePicture(picture: PictureType): void {
        // The button goes with its picture, so focus moves to another one, or
        // to the field when there is none.
        const buttons = list.current?.querySelectorAll("button");
        const at = pictures.indexOf(picture);
        (
            buttons?.[at + 1] ??
            buttons?.[at - 1] ??
            field.current?.querySelector("input")
        )?.focus();
        URL.revokeObjectURL(picture.url);
        setPictures(pictures.filter((one) => one !== picture));
    }

    return (
        <div className="flex w-full max-w-2xl flex-col gap-3">
            <FileInput
                ref={field}
                name="pictures"
                accept="image/png,image/jpeg,image/webp"
                maxSize={MAXIMUM_SIZE}
                multiple
                // The pictures below hold what was added, so it starts empty.
                value={[]}
                onValueChange={addPictures}
                onReject={(files) =>
                    setMessage(
                        `Not added: ${files.map(({ file }) => file.name).join(", ")}. Use a PNG, JPEG or WebP under 5 MB.`,
                    )
                }
                className="min-h-52 bg-muted-accent"
            >
                <span className="mbe-3 rounded-full bg-background p-3">
                    <ImagePlusIcon className="size-6" aria-hidden="true" />
                </span>
                <FileInputTitle overLabel="Release to add them">
                    Drop pictures here, or press to choose
                </FileInputTitle>
                <FileInputDescription>
                    PNG, JPEG or WebP, up to 5 MB each
                </FileInputDescription>
            </FileInput>
            <p role="status" className="text-sm text-danger-dark empty:hidden">
                {message}
            </p>
            <ul
                ref={list}
                aria-label="Pictures of your page"
                className="grid grid-cols-2 gap-4 empty:hidden tablet:grid-cols-4"
            >
                {pictures.map((picture) => (
                    <li
                        key={picture.url}
                        className="relative aspect-4/3 overflow-hidden rounded-xl"
                    >
                        <Image
                            src={picture.url}
                            alt={picture.name}
                            className="size-full object-cover"
                        />
                        <Button
                            size="icon-xs"
                            aria-label={`Remove ${picture.name}`}
                            className="absolute inset-e-1.5 top-1.5 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                            onClick={() => removePicture(picture)}
                        >
                            <XIcon aria-hidden="true" />
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
