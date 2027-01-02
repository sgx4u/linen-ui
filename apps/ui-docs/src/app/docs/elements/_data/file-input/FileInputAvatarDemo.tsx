import type { JSX } from "react";
import { CameraIcon, UserRoundIcon } from "lucide-react";

import {
    ImageInput,
    ImageInputDropzone,
    ImageInputPreview,
    ImageInputRemove,
} from "@/components/ui/file-input";
import { URLS } from "@/constants/url.constant";

export function FileInputAvatarDemo(): JSX.Element {
    return (
        <ImageInput
            label="Profile picture"
            name="avatar"
            shape="circle"
            defaultValue={`${URLS.IMAGE_URLS.NATURE}/3.webp`}
            className="flex w-full max-w-md items-center gap-4"
        >
            <div className="relative shrink-0">
                <ImageInputDropzone className="size-24">
                    <ImageInputPreview>
                        <UserRoundIcon className="size-8" aria-hidden="true" />
                    </ImageInputPreview>
                </ImageInputDropzone>
                <span className="pointer-events-none absolute inset-e-0 bottom-0 rounded-full border-2 border-background bg-primary p-1.5 text-primary-foreground">
                    <CameraIcon className="size-3.5" aria-hidden="true" />
                </span>
            </div>
            <div className="flex flex-col items-start gap-3">
                <div>
                    <p className="text-sm font-semibold">Theme Designer</p>
                    <p className="text-sm text-muted-foreground">
                        Press the picture to change it, or drop a new one on it.
                    </p>
                </div>
                <ImageInputRemove>Remove picture</ImageInputRemove>
            </div>
        </ImageInput>
    );
}
