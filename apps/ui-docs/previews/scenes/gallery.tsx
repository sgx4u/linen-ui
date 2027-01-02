import type { JSX } from "react";

import { Gallery, GalleryItem } from "@/components/ui/gallery";

import { Cursor, nature, Plane, Scene } from "../frame";

const PICTURES = [
    { picture: 147, shape: "[&_img]:aspect-square" },
    { picture: 19, shape: "[&_img]:aspect-3/4" },
    { picture: 119, shape: "[&_img]:aspect-square" },
    { picture: 58, shape: "[&_img]:aspect-4/5" },
    { picture: 40, shape: "[&_img]:aspect-4/3" },
    { picture: 139, shape: "[&_img]:aspect-4/3" },
    { picture: 28, shape: "[&_img]:aspect-4/3" },
    { picture: 142, shape: "[&_img]:aspect-square" },
    { picture: 21, shape: "[&_img]:aspect-square" },
    { picture: 8, shape: "[&_img]:aspect-4/3" },
    { picture: 90, shape: "[&_img]:aspect-3/4" },
    { picture: 127, shape: "[&_img]:aspect-4/5" },
].map((entry) => ({
    ...entry,
    src: nature(entry.picture),
    alt: `Nature ${entry.picture}`,
}));

export const actions = [{ type: "hover", target: "button >> nth=4" }] as const;

export default function GalleryScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2}>
            <Plane x={600} y={370} width={780} scale={1.75} rotate={-11}>
                <Gallery
                    label="Nature"
                    pictures={PICTURES}
                    layout="masonry"
                    className="columns-4"
                >
                    {PICTURES.map(({ src, shape }, index) => (
                        <GalleryItem
                            key={src}
                            index={index}
                            className={shape}
                        />
                    ))}
                </Gallery>
            </Plane>
            <Cursor x={560} y={380} size={64} />
        </Scene>
    );
}
