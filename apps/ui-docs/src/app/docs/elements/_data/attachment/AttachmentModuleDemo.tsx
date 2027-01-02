"use client";

import { type JSX, useState } from "react";

import { AttachmentActions } from "@/components/ui/attachment";
import { AttachmentModule } from "@/components/ui/attachment-module";
import { Button } from "@/components/ui/button";

const documents = [
    { title: "migration-guide.pdf", description: "Ready to read · 640 KB" },
    { title: "component-api.pdf", description: "Ready to read · 1.2 MB" },
    {
        title: "release-notes.pdf",
        description: "Your agent is still writing it",
        state: "processing",
    },
] as const;

export function AttachmentModuleDemo(): JSX.Element {
    const [approved, setApproved] = useState<readonly string[]>([]);

    return (
        <section
            aria-label="Documents to review"
            className="flex w-full max-w-md flex-col gap-3"
        >
            <h3 className="text-lg leading-6 font-semibold">
                Documents to review
            </h3>
            {documents.map((document) => {
                const { title } = document;
                const isApproved = approved.includes(title);

                return (
                    <AttachmentModule key={title} {...document}>
                        {!("state" in document) && (
                            <AttachmentActions className="ms-auto">
                                <Button
                                    variant={
                                        isApproved ? "success-light" : "outline"
                                    }
                                    size="xs"
                                    aria-label={`Approve ${title}`}
                                    aria-pressed={isApproved}
                                    onClick={() =>
                                        setApproved(
                                            isApproved
                                                ? approved.filter(
                                                      (one) => one !== title,
                                                  )
                                                : [...approved, title],
                                        )
                                    }
                                >
                                    {isApproved ? "Approved" : "Approve"}
                                </Button>
                            </AttachmentActions>
                        )}
                    </AttachmentModule>
                );
            })}
        </section>
    );
}
