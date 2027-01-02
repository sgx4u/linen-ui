"use client";

import { type JSX, useRef, useState } from "react";
import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import {
    cropImage,
    type CropImageArgumentsType,
    ImageCropper,
    ImageCropperArea,
    ImageCropperZoom,
} from "@/components/ui/image-cropper";
import { Input } from "@/components/ui/input";
import { URLS } from "@/constants/url.constant";

const START = `${URLS.IMAGE_URLS.NATURE}/62.webp`;

export function ImageCropperAvatarDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [source, setSource] = useState(START);
    const [avatar, setAvatar] = useState(START);
    const cut = useRef<CropImageArgumentsType>(null);

    const apply = async (): Promise<void> => {
        if (cut.current === null) return;

        const blob = await cropImage({ ...cut.current, width: 320 });
        URL.revokeObjectURL(avatar);
        setAvatar(URL.createObjectURL(blob));
        setOpen(false);
    };

    return (
        <div className="flex flex-col items-center gap-3">
            <Image
                src={avatar}
                alt="Your picture"
                className="size-28 rounded-full"
            />
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger variant="outline">
                    <PencilIcon className="size-4" aria-hidden="true" />
                    Change picture
                </DialogTrigger>
                <DialogContent size="sm">
                    <DialogTitle>Change your picture</DialogTitle>
                    <div className="mt-3 flex flex-col gap-3">
                        <Input
                            type="file"
                            accept="image/*"
                            aria-label="Choose a picture"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (!file) return;

                                URL.revokeObjectURL(source);
                                setSource(URL.createObjectURL(file));
                            }}
                        />
                        <ImageCropper
                            src={source}
                            alt="The chosen picture"
                            crossOrigin="anonymous"
                            shape="round"
                            onCropChange={(crop, details) => {
                                cut.current = { ...details, crop };
                            }}
                        >
                            <ImageCropperArea className="[--cropper-height:18rem]" />
                            <ImageCropperZoom />
                        </ImageCropper>
                        <div className="flex justify-end gap-2">
                            <DialogClose variant="ghost">Cancel</DialogClose>
                            <Button onClick={apply}>Apply</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
