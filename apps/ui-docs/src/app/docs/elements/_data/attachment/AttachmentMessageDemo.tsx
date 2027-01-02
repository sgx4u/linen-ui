import type { JSX } from "react";
import { DownloadIcon, FileCodeIcon, FileTextIcon } from "lucide-react";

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
    Message,
    MessageBody,
    MessageContent,
    MessageName,
} from "@/components/ui/message";

const file = 'export default {\n    title: "Components",\n};\n';

export function AttachmentMessageDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-6">
            <Message align="end">
                <MessageBody>
                    <MessageName className="self-end">You</MessageName>
                    <MessageContent variant="primary">
                        The docs build stops at this page. Can you fix it?
                    </MessageContent>
                    <Attachment className="w-72 self-end">
                        <AttachmentMedia>
                            <FileTextIcon aria-hidden="true" />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>build-log.txt</AttachmentTitle>
                            <AttachmentDescription>
                                Text · 14 KB
                            </AttachmentDescription>
                        </AttachmentContent>
                    </Attachment>
                </MessageBody>
            </Message>

            <Message>
                <MessageBody>
                    <MessageName>Agent</MessageName>
                    <MessageContent variant="secondary">
                        The page had no title. I added one, so the build goes
                        through now.
                    </MessageContent>
                    <Attachment className="w-72">
                        <AttachmentMedia>
                            <FileCodeIcon aria-hidden="true" />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>
                                components.data.ts
                            </AttachmentTitle>
                            <AttachmentDescription>
                                TypeScript · 1 KB
                            </AttachmentDescription>
                        </AttachmentContent>
                        <AttachmentActions className="ms-auto">
                            <Button asChild variant="ghost" size="icon-xs">
                                <a
                                    href={`data:text/plain,${encodeURIComponent(file)}`}
                                    download="components.data.ts"
                                    aria-label="Download components.data.ts"
                                >
                                    <DownloadIcon aria-hidden="true" />
                                </a>
                            </Button>
                        </AttachmentActions>
                    </Attachment>
                </MessageBody>
            </Message>
        </div>
    );
}
