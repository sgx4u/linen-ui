import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
} from "@/components/ui/message";

export function MessageDefaultDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <Message>
                <MessageAvatar>
                    <AvatarModule
                        name="Theme Designer"
                        src={IMAGES.USER[1]}
                        size="sm"
                    />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>Theme Designer</MessageName>
                    <MessageContent variant="tinted">
                        Good morning! The new dark theme is ready.
                    </MessageContent>
                    <MessageContent variant="tinted">
                        Can you try it on the docs before we release it?
                    </MessageContent>
                    <MessageFooter>9:41 AM</MessageFooter>
                </MessageBody>
            </Message>
            <Message align="end">
                <MessageAvatar>
                    <AvatarModule name="You" src={IMAGES.USER[0]} size="sm" />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>You</MessageName>
                    <MessageContent>
                        Just did. The code blocks are much easier to read now.
                    </MessageContent>
                    <MessageFooter>9:44 AM · Read</MessageFooter>
                </MessageBody>
            </Message>
            <Message>
                <MessageAvatar>
                    <AvatarModule
                        name="Theme Designer"
                        src={IMAGES.USER[1]}
                        size="sm"
                    />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>Theme Designer</MessageName>
                    <MessageContent variant="tinted">
                        Great, then it goes out today.
                    </MessageContent>
                    <MessageFooter>9:45 AM</MessageFooter>
                </MessageBody>
            </Message>
        </div>
    );
}
