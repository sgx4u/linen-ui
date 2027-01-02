import type { JSX } from "react";

import { ImageCropper, ImageCropperArea } from "@/components/ui/image-cropper";
import { URLS } from "@/constants/url.constant";

export function ImageCropperFrameDemo(): JSX.Element {
    return (
        <ImageCropper
            src={`${URLS.IMAGE_URLS.NATURE}/140.webp`}
            alt="A white flower about to open"
            defaultCrop={{ x: 0.2, y: 0.15, width: 0.55, height: 0.7 }}
            grid={false}
            className="mx-auto max-w-lg"
        >
            <ImageCropperArea />
        </ImageCropper>
    );
}
