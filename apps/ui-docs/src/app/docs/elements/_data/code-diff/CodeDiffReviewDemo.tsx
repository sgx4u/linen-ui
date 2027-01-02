"use client";

import { type JSX, useState } from "react";
import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeDiff } from "@/components/ui/code-diff";

const CHANGES = [
    {
        fileName: "empty-state.tsx",
        before: `<Empty>
    <EmptyTitle>Nothing here</EmptyTitle>
</Empty>`,
        after: `<Empty>
    <EmptyTitle>Your album is empty</EmptyTitle>
    <EmptyActions>
        <Button onClick={addPicture}>Add a picture</Button>
    </EmptyActions>
</Empty>`,
    },
    {
        fileName: "gallery.tsx",
        before: `<Image src={picture.url} />`,
        after: `<Image src={picture.url} alt={picture.name} />`,
    },
];

export function CodeDiffReviewDemo(): JSX.Element {
    const [answers, setAnswers] = useState<
        Partial<Record<string, "Accepted" | "Rejected">>
    >({});

    return (
        <div className="grid w-full max-w-2xl gap-4">
            {CHANGES.map(({ fileName, before, after }) => {
                const answer = answers[fileName];
                const decide = (next: typeof answer): void =>
                    setAnswers({ ...answers, [fileName]: next });

                return (
                    <CodeDiff
                        key={fileName}
                        before={before}
                        after={after}
                        fileName={fileName}
                        label={`Changes of ${fileName}`}
                        controls={false}
                        defaultWrapped
                        actions={
                            answer === undefined ? (
                                <>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => decide("Rejected")}
                                    >
                                        <XIcon aria-hidden="true" />
                                        Reject
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() => decide("Accepted")}
                                    >
                                        <CheckIcon aria-hidden="true" />
                                        Accept
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Badge
                                        role="status"
                                        variant={
                                            answer === "Accepted"
                                                ? "success"
                                                : "danger"
                                        }
                                    >
                                        {answer}
                                    </Badge>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => decide(undefined)}
                                    >
                                        <RotateCcwIcon aria-hidden="true" />
                                        Undo
                                    </Button>
                                </>
                            )
                        }
                    />
                );
            })}
        </div>
    );
}
