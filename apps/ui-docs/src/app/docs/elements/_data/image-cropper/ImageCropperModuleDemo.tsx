import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { ImageCropperModule } from "@/components/ui/image-cropper-module";

export function ImageCropperModuleDemo(): JSX.Element {
    return (
        <ImageCropperModule
            src={`${URLS.IMAGE_URLS.NATURE}/64.webp`}
            alt="A distant galaxy in a dark sky"
            aspect={1}
            name="cover-crop"
            className="mx-auto w-full max-w-md"
        />
    );
}
