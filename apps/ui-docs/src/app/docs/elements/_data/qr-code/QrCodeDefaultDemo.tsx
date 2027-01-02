import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { QrCode } from "@/components/ui/qr-code";
import { URLS } from "@/constants/url.constant";

export function QrCodeDefaultDemo(): JSX.Element {
    return (
        <div className="relative isolate flex w-full max-w-2xl flex-col items-center gap-6 overflow-hidden rounded-xl p-6 text-center text-light mobile:flex-row mobile:text-start">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/140.webp`}
                alt=""
                className="absolute inset-0 -z-20 size-full object-cover"
                loading="eager"
            />
            <div className="absolute inset-0 -z-10 bg-overlay" />
            <QrCode
                text="https://linen-ui.com/docs"
                label="Opens the docs of linen-ui"
                size="md"
                shape="dots"
            />
            <div>
                <p className="text-lg leading-6 font-semibold">
                    Read the docs on your phone
                </p>
                <p className="text-sm text-light">
                    Point your camera at the code, or open linen-ui.com/docs.
                </p>
            </div>
        </div>
    );
}
