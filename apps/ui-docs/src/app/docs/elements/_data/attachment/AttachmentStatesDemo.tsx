"use client";

import {
    type Dispatch,
    type JSX,
    type SetStateAction,
    useEffect,
    useState,
} from "react";
import {
    CircleCheckIcon,
    ClockIcon,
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

type StateType = "waiting" | "uploading" | "processing" | "ready" | "failed";

type UploadType = {
    readonly name: string;
    readonly size: string;
    readonly state: StateType;
};

const start: readonly UploadType[] = [
    { name: "getting-started.pdf", size: "1.8 MB", state: "ready" },
    { name: "component-previews.zip", size: "12 MB", state: "uploading" },
    { name: "accessibility-report.pdf", size: "3.4 MB", state: "processing" },
    { name: "dialog-recording.mp4", size: "28 MB", state: "failed" },
    { name: "theme-colors.json", size: "6 KB", state: "waiting" },
];

const icons = {
    waiting: ClockIcon,
    uploading: ClockIcon,
    processing: ClockIcon,
    ready: CircleCheckIcon,
    failed: TriangleAlertIcon,
};

/** What comes after a state that ends by itself. This demo only waits. */
const nextStates: Partial<
    Record<StateType, { readonly state: StateType; readonly after: number }>
> = {
    uploading: { state: "processing", after: 2000 },
    processing: { state: "ready", after: 1500 },
};

/** Says what is going on with one file. */
const describe = ({ size, state }: UploadType): string =>
    ({
        waiting: size,
        uploading: `Uploading ${size}`,
        processing: "Checking the file",
        ready: `Uploaded · ${size}`,
        failed: "The connection was lost",
    })[state];

/** Gives the files with one of them in another state. */
const moveFile =
    (name: string, state: StateType) =>
    (files: readonly UploadType[]): readonly UploadType[] =>
        files.map((file) => (file.name === name ? { ...file, state } : file));

/** What can be done with a file in each state. */
const actions = {
    waiting: { label: "Upload", variant: "outline" },
    uploading: { label: "Stop", variant: "ghost" },
    processing: { label: "Stop", variant: "ghost" },
    failed: { label: "Try again", variant: "danger-light" },
} as const;

/** Shows one file, with the button for what can be done with it. */
function Upload({
    file,
    onChange,
}: {
    readonly file: UploadType;
    readonly onChange: Dispatch<SetStateAction<readonly UploadType[]>>;
}): JSX.Element {
    const { name, state } = file;
    const Icon = icons[state];
    const isBusy = state === "uploading" || state === "processing";

    useEffect(() => {
        const next = nextStates[state];
        if (next === undefined) return undefined;

        const timer = setTimeout(
            () => onChange(moveFile(name, next.state)),
            next.after,
        );

        return () => clearTimeout(timer);
    }, [name, state, onChange]);

    return (
        <Attachment state={state}>
            <AttachmentMedia
                className={state === "ready" ? "text-success-dark" : ""}
            >
                <Icon aria-hidden="true" />
            </AttachmentMedia>
            <AttachmentContent>
                <AttachmentTitle>{name}</AttachmentTitle>
                <AttachmentDescription>{describe(file)}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions className="ms-auto">
                {/* One button for every state, so a press keeps the focus. */}
                {state !== "ready" && (
                    <Button
                        variant={actions[state].variant}
                        size={isBusy ? "icon-xs" : "xs"}
                        aria-label={`${actions[state].label}: ${name}`}
                        onClick={() =>
                            onChange(
                                moveFile(
                                    name,
                                    isBusy ? "waiting" : "uploading",
                                ),
                            )
                        }
                    >
                        {isBusy ? (
                            <XIcon aria-hidden="true" />
                        ) : (
                            actions[state].label
                        )}
                    </Button>
                )}
            </AttachmentActions>
        </Attachment>
    );
}

export function AttachmentStatesDemo(): JSX.Element {
    const [files, setFiles] = useState(start);
    const readyCount = files.filter(({ state }) => state === "ready").length;

    return (
        <section
            aria-label="Upload docs files"
            className="flex w-full max-w-md flex-col gap-3"
        >
            <header className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold">Upload docs files</h3>
                    <p className="text-sm text-muted-foreground">
                        {readyCount} of {files.length} uploaded
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFiles(start)}
                >
                    Start again
                </Button>
            </header>

            {files.map((file) => (
                <Upload key={file.name} file={file} onChange={setFiles} />
            ))}
        </section>
    );
}
