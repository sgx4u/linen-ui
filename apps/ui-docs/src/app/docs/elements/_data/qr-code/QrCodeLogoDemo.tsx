import { BlocksIcon } from "lucide-react";
import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { QrCode } from "@/components/ui/qr-code";
import { URLS } from "@/constants/url.constant";

export function QrCodeLogoDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-4">
            <QrCode
                text="https://linen-ui.com/docs/elements/qr-code"
                label="Opens this page"
                className="border"
            >
                <BlocksIcon />
            </QrCode>
            <QrCode
                text="https://linen-ui.com/docs/styling"
                label="Opens the styling guide"
                shape="dots"
                className="border"
            >
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/24.webp`}
                    alt=""
                    className="size-full rounded-[calc(var(--radius-md)/2)] object-cover"
                />
            </QrCode>
        </div>
    );
}
