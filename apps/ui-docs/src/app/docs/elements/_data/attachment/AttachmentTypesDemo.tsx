import type { JSX } from "react";
import {
    DownloadIcon,
    FileArchiveIcon,
    FileCodeIcon,
    FileHeadphoneIcon,
    FilePlayIcon,
    FileSpreadsheetIcon,
    FileTextIcon,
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

const files = [
    {
        name: "getting-started.pdf",
        text: "Document · 1.8 MB",
        icon: FileTextIcon,
        color: "text-danger-dark",
    },
    {
        name: "components.zip",
        text: "Archive · 12 MB",
        icon: FileArchiveIcon,
        color: "text-warn-dark",
    },
    {
        name: "theme-colors.tsx",
        text: "Code · 6 KB",
        icon: FileCodeIcon,
        color: "text-tone-2-dark",
    },
    {
        name: "component-checks.xlsx",
        text: "Spreadsheet · 240 KB",
        icon: FileSpreadsheetIcon,
        color: "text-success-dark",
    },
    {
        name: "set-up-in-five-steps.mp4",
        text: "Video · 28 MB",
        icon: FilePlayIcon,
        color: "text-secondary-dark",
    },
    {
        name: "release-talk.mp3",
        text: "Audio · 9 MB",
        icon: FileHeadphoneIcon,
        color: "text-tone-1-dark",
    },
];

export function AttachmentTypesDemo(): JSX.Element {
    return (
        <section
            aria-label="Release files"
            className="flex w-full max-w-2xl flex-col gap-3"
        >
            <header>
                <h3 className="text-lg leading-6 font-semibold">
                    Release v1.0.0
                </h3>
                <p className="text-sm text-muted-foreground">
                    {files.length} files to download
                </p>
            </header>
            <div className="grid gap-4 tablet:grid-cols-2">
                {files.map(({ name, text, icon: Icon, color }) => (
                    <Attachment key={name}>
                        <AttachmentMedia className={color}>
                            <Icon aria-hidden="true" />
                        </AttachmentMedia>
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
                                aria-label={`Download ${name}`}
                            >
                                <DownloadIcon aria-hidden="true" />
                            </Button>
                        </AttachmentActions>
                    </Attachment>
                ))}
            </div>
        </section>
    );
}
