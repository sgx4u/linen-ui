import type { JSX } from "react";
import { XIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";

export function AttachmentImageDemo(): JSX.Element {
    return (
        <Attachment layout="picture" className="relative">
            <AttachmentMedia>
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/26.webp`}
                    alt="Lilac petals from close by"
                />
            </AttachmentMedia>
            <AttachmentContent>
                <AttachmentTitle>Lilac petals</AttachmentTitle>
                <AttachmentDescription>WebP image</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions className="absolute inset-e-3 top-3">
                <Button
                    variant="danger"
                    size="icon-xs"
                    className="size-5"
                    aria-label="Remove Lilac petals"
                >
                    <XIcon className="size-3" aria-hidden="true" />
                </Button>
            </AttachmentActions>
        </Attachment>
    );
}
