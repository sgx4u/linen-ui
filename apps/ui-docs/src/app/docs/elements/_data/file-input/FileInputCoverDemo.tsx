import type { JSX } from "react";
import { ImagePlusIcon } from "lucide-react";

import {
    FileInputTitle,
    ImageInput,
    ImageInputDropzone,
    ImageInputPreview,
    ImageInputRemove,
} from "@/components/ui/file-input";
import { URLS } from "@/constants/url.constant";

export function FileInputCoverDemo(): JSX.Element {
    return (
        <ImageInput
            label="Cover"
            name="cover"
            defaultValue={`${URLS.IMAGE_URLS.NATURE}/149.webp`}
            className="w-full max-w-2xl"
        >
            <ImageInputDropzone className="h-56 w-full tablet:h-72">
                <ImageInputPreview>
                    <span className="pbe-8 text-sm">
                        A wide picture looks best here
                    </span>
                </ImageInputPreview>
                <span className="absolute bottom-4 flex items-center gap-1.5 rounded-full bg-light px-4 py-2 text-sm text-dark">
                    <ImagePlusIcon className="size-4" aria-hidden="true" />
                    <FileInputTitle overLabel="Release to use it">
                        Choose or drop a cover
                    </FileInputTitle>
                </span>
            </ImageInputDropzone>
            <ImageInputRemove className="inset-e-3 top-3" />
        </ImageInput>
    );
}
