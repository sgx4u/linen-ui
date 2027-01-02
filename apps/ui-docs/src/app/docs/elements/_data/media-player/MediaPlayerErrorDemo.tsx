import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { MediaPlayer } from "@/components/ui/media-player";

export function MediaPlayerErrorDemo(): JSX.Element {
    return (
        <MediaPlayer
            label="A file that is no video"
            src={`${URLS.MEDIA_URLS.SAMPLE}/sample-captions.vtt`}
            labels={{ error: "This clip could not be loaded." }}
            className="max-w-md"
        />
    );
}
