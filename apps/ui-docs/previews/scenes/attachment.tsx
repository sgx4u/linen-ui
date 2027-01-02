import type { JSX } from "react";
import {
    CircleCheckIcon,
    FileArchiveIcon,
    FileTextIcon,
    TriangleAlertIcon,
    XIcon,
} from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";

import { Cursor, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const FILES = [
    {
        name: "getting-started.pdf",
        text: "Document · 1.8 MB",
        state: "ready",
        icon: <FileTextIcon className="text-danger-dark" />,
    },
    {
        name: "component-previews.zip",
        text: "Uploading 12 MB",
        state: "uploading",
        icon: <FileArchiveIcon />,
    },
    {
        name: "dialog-recording.mp4",
        text: "The connection was lost",
        state: "failed",
        icon: <TriangleAlertIcon />,
    },
    {
        name: "theme-colors.json",
        text: "Uploaded · 6 KB",
        state: "ready",
        icon: <CircleCheckIcon className="text-success-dark" />,
    },
] as const;

export default function AttachmentScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={5} pattern="dots">
            <Plane x={420} y={338} width={330} scale={1.85} tiltY={18}>
                <div className="flex flex-col gap-3">
                    {FILES.map(({ name, text, state, icon }) => (
                        <Attachment
                            key={name}
                            state={state}
                            className={`bg-card ${FLOAT_SHADOW}`}
                        >
                            <AttachmentMedia>{icon}</AttachmentMedia>
                            <AttachmentContent>
                                <AttachmentTitle>{name}</AttachmentTitle>
                                <AttachmentDescription>
                                    {text}
                                </AttachmentDescription>
                            </AttachmentContent>
                            <AttachmentActions className="ms-auto">
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={`Remove ${name}`}
                                >
                                    <XIcon />
                                </Button>
                            </AttachmentActions>
                        </Attachment>
                    ))}
                </div>
            </Plane>
            <Plane x={935} y={340} scale={1.9} tiltY={-18}>
                <Attachment
                    layout="picture"
                    className={`relative bg-card ${FLOAT_SHADOW}`}
                >
                    <AttachmentMedia>
                        <img
                            src={nature(26)}
                            alt=""
                            className="size-full object-cover"
                        />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>lilac-petals.webp</AttachmentTitle>
                        <AttachmentDescription>
                            WebP image
                        </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions className="absolute inset-e-3 top-3">
                        <Button
                            variant="danger"
                            size="icon-xs"
                            aria-label="Remove lilac-petals.webp"
                        >
                            <XIcon />
                        </Button>
                    </AttachmentActions>
                </Attachment>
            </Plane>
            <Cursor x={1010} y={230} />
        </Scene>
    );
}
