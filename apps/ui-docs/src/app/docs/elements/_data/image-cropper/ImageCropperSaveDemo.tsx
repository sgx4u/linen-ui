"use client";

import { type JSX, useRef, useState } from "react";
import { CropIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import {
    cropImage,
    type CropImageArgumentsType,
    ImageCropper,
    ImageCropperArea,
} from "@/components/ui/image-cropper";
import { URLS } from "@/constants/url.constant";

export function ImageCropperSaveDemo(): JSX.Element {
    const cut = useRef<CropImageArgumentsType>(null);
    const [saved, setSaved] = useState<{ url: string; size: number }>();

    const save = async (): Promise<void> => {
        if (cut.current === null) return;

        const blob = await cropImage({
            ...cut.current,
            width: 800,
            type: "image/webp",
        });
        if (saved) URL.revokeObjectURL(saved.url);
        setSaved({ url: URL.createObjectURL(blob), size: blob.size });
    };

    return (
        <div className="grid w-full max-w-2xl items-start gap-6 tablet:grid-cols-2">
            <div className="flex flex-col items-start gap-3">
                <ImageCropper
                    src={`${URLS.IMAGE_URLS.NATURE}/24.webp`}
                    alt="Pink candles that float among blossom"
                    crossOrigin="anonymous"
                    aspect={1}
                    onCropChange={(crop, details) => {
                        cut.current = { ...details, crop };
                    }}
                >
                    <ImageCropperArea />
                </ImageCropper>
                <Button onClick={save}>
                    <CropIcon className="size-4" aria-hidden="true" />
                    Save the crop
                </Button>
            </div>
            <div className="flex flex-col items-center gap-1.5">
                {saved ? (
                    <>
                        <Image
                            src={saved.url}
                            alt="The saved crop"
                            className="w-full max-w-64 rounded-md"
                        />
                        <p className="text-sm text-muted-foreground">
                            WebP, {Math.ceil(saved.size / 1024)} KB
                        </p>
                    </>
                ) : (
                    <p className="self-center py-16 text-sm text-muted-foreground">
                        The saved file shows here.
                    </p>
                )}
            </div>
        </div>
    );
}
