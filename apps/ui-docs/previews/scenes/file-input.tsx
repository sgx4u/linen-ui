import type { JSX } from "react";
import { CloudUploadIcon, XIcon } from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import {
    FileInput,
    FileInputDescription,
    FileInputTitle,
} from "@/components/ui/file-input";
import { Progress } from "@/components/ui/progress";

import { Cursor, FLOAT_SHADOW, nature, Panel, Plane, Scene } from "../frame";

/** Holds a file over the area, so it shows that it can be dropped. */
function holdOver(node: HTMLDivElement | null): void {
    const data = new DataTransfer();
    data.items.add(new File([""], "cover.webp", { type: "image/webp" }));
    node?.querySelector("[data-slot=file-input]")?.dispatchEvent(
        new DragEvent("dragenter", { bubbles: true, dataTransfer: data }),
    );
}

export default function FileInputScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={4} pattern="dots">
            <Plane x={545} y={340} width={380} scale={1.95}>
                <Panel className="flex flex-col gap-3">
                    <div ref={holdOver}>
                        <FileInput name="uploads" multiple className="min-h-44">
                            <CloudUploadIcon className="size-9 text-muted-foreground" />
                            <FileInputTitle
                                overLabel="Release to upload"
                                className="text-base"
                            >
                                Drop files to upload
                            </FileInputTitle>
                            <FileInputDescription>
                                Pictures and guides, up to 5 MB
                            </FileInputDescription>
                        </FileInput>
                    </div>
                    <Attachment>
                        <AttachmentMedia />
                        <AttachmentContent className="flex-1">
                            <AttachmentTitle>guide.pdf</AttachmentTitle>
                            <AttachmentDescription>
                                62% of 1.8 MB
                            </AttachmentDescription>
                            <Progress
                                size="sm"
                                value={62}
                                aria-label="Upload of guide.pdf"
                                className="mbs-1.5"
                            />
                        </AttachmentContent>
                        <AttachmentActions>
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Remove guide.pdf"
                            >
                                <XIcon />
                            </Button>
                        </AttachmentActions>
                    </Attachment>
                </Panel>
            </Plane>
            <Plane x={965} y={215} scale={1.9} rotate={9}>
                <img
                    src={nature(54)}
                    alt=""
                    className={`h-28 w-36 rounded-xl border-4 border-card object-cover ${FLOAT_SHADOW}`}
                />
            </Plane>
            <Cursor x={900} y={250} size={64} />
        </Scene>
    );
}
