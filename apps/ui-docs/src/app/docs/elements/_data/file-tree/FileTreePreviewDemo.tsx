"use client";

import { type JSX, useState } from "react";

import { FileTree } from "@/components/ui/file-tree";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES: Readonly<Record<string, string>> = {
    "nature/flowers/blossom.webp": "33",
    "nature/flowers/hellebore.webp": "20",
    "nature/flowers/rose.webp": "122",
    "nature/water/lake-pier.webp": "45",
    "nature/water/sea.webp": "134",
    "nature/mountains/ridge.webp": "11",
    "nature/mountains/snow.webp": "130",
};

export function FileTreePreviewDemo(): JSX.Element {
    const [path, setPath] = useState("nature/flowers/hellebore.webp");

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 gap-4 tablet:grid-cols-[14rem_1fr]">
            <FileTree
                label="Pictures"
                files={Object.keys(PICTURES)}
                selected={path}
                onSelect={setPath}
            />
            <figure className="relative h-60 overflow-hidden rounded-xl tablet:h-auto tablet:min-h-80">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/${PICTURES[path]}.webp`}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <figcaption className="absolute inset-s-3 bottom-3 rounded-full bg-light px-3 py-1 text-sm text-dark">
                    {path.split("/").at(-1)}
                </figcaption>
            </figure>
        </div>
    );
}
