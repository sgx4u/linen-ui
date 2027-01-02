import type { JSX } from "react";

import {
    ImageCropper,
    ImageCropperArea,
    ImageCropperPreview,
    ImageCropperReset,
    ImageCropperRotation,
    ImageCropperZoom,
} from "@/components/ui/image-cropper";
import { URLS } from "@/constants/url.constant";

export function ImageCropperDefaultDemo(): JSX.Element {
    return (
        <ImageCropper
            src={`${URLS.IMAGE_URLS.NATURE}/149.webp`}
            alt="Young conifer"
            aspect={16 / 9}
            defaultCrop={{ x: 0.15, y: 0.15, width: 0.7, height: 0.7 }}
            className="mx-auto max-w-2xl gap-6"
        >
            <ImageCropperArea />
            <div className="grid items-center gap-6 tablet:grid-cols-[13rem_minmax(0,1fr)]">
                <figure className="flex w-full max-w-56 flex-col gap-1.5 justify-self-center">
                    <ImageCropperPreview className="w-full" />
                    <figcaption className="text-sm text-muted-foreground">
                        Cover of your docs site
                    </figcaption>
                </figure>
                <div className="flex flex-col gap-3">
                    <ImageCropperZoom />
                    <ImageCropperRotation />
                    <ImageCropperReset className="self-start" />
                </div>
            </div>
        </ImageCropper>
    );
}
