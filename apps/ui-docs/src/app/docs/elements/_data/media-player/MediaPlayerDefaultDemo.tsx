import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { MediaPlayer } from "@/components/ui/media-player";

export function MediaPlayerDefaultDemo(): JSX.Element {
    return (
        <MediaPlayer
            label="A look at Linen UI"
            src={`${URLS.MEDIA_URLS.SAMPLE}/sample-video.webm`}
            poster={`${URLS.IMAGE_URLS.NATURE}/124.webp`}
            mediaProps={{ crossOrigin: "anonymous" }}
            className="max-w-xl"
        >
            <track
                kind="captions"
                src={`${URLS.MEDIA_URLS.SAMPLE}/sample-captions.vtt`}
                srcLang="en"
                label="English"
                default
            />
        </MediaPlayer>
    );
}
