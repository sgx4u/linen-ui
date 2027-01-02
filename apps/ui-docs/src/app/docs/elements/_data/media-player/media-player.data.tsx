import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the MediaPlayer. */
const element: DocsElementType = {
    demo: {
        file: "MediaPlayerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Audio",
            file: "MediaPlayerAudioDemo.tsx",
        },
        {
            title: "Your own controls",
            file: "MediaPlayerControlsDemo.tsx",
        },
        {
            title: "Events of the media",
            file: "MediaPlayerEventsDemo.tsx",
        },
        {
            title: "Another language",
            file: "MediaPlayerLabelsDemo.tsx",
        },
        {
            title: "Cannot be played",
            file: "MediaPlayerErrorDemo.tsx",
        },
    ],
    modules: [],
    api: [
        "MediaPlayer",
        "MediaPlayerControls",
        "MediaPlayerPlay",
        "MediaPlayerSeek",
        "MediaPlayerTime",
        "MediaPlayerVolume",
        "MediaPlayerSpeed",
        "MediaPlayerCaptions",
        "MediaPlayerPictureInPicture",
        "MediaPlayerFullscreen",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Media Player element.",
        },
    ],
};

export default element;
