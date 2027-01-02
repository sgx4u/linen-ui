import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
} from "@/components/ui/message";

export function MessageMediaDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <Message>
                <MessageAvatar>
                    <AvatarModule
                        name="Page Builder"
                        src={IMAGES.USER[3]}
                        size="sm"
                    />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>Page Builder</MessageName>
                    <MessageContent
                        variant="tinted"
                        radius="xl"
                        className="p-1.5"
                    >
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/132.webp`}
                            alt="The sun above a sea of clouds"
                            className="aspect-video w-72 max-w-full rounded-md object-cover"
                        />
                        <p className="px-1.5 pt-2 pb-1">
                            Is this one good for the top of the page?
                        </p>
                    </MessageContent>
                    <MessageFooter>2:10 PM</MessageFooter>
                </MessageBody>
            </Message>
            <Message align="end">
                <MessageBody>
                    <MessageContent radius="xl">
                        Perfect. Put it in an{" "}
                        <Link href="/docs/elements/aspect-ratio">
                            Aspect Ratio
                        </Link>
                        , so it keeps its shape on a phone.
                    </MessageContent>
                    <MessageFooter>2:12 PM</MessageFooter>
                </MessageBody>
            </Message>
        </div>
    );
}
