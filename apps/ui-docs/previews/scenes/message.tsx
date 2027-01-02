import type { JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
} from "@/components/ui/message";

import { nature, Panel, Plane, Scene } from "../frame";

function Picture({ name, number }: { name: string; number: number }) {
    return (
        <MessageAvatar>
            <AvatarModule name={name} src={nature(number)} size="sm" />
        </MessageAvatar>
    );
}

export default function MessageScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={5} pattern="dots">
            <Plane x={600} y={345} width={430} scale={1.95}>
                <Panel className="flex flex-col gap-4 p-6">
                    <Message>
                        <Picture name="Theme Designer" number={88} />
                        <MessageBody>
                            <MessageName>Theme Designer</MessageName>
                            <MessageContent variant="tinted">
                                The new dark theme is ready!
                            </MessageContent>
                            <MessageFooter className="gap-1.5">
                                <Button size="xs" variant="outline">
                                    🎉 2
                                </Button>
                                <Button size="xs" variant="outline">
                                    👍 1
                                </Button>
                            </MessageFooter>
                        </MessageBody>
                    </Message>
                    <Message align="end">
                        <Picture name="Docs Writer" number={92} />
                        <MessageBody>
                            <MessageContent>
                                Love it. Code blocks read so well now.
                            </MessageContent>
                            <MessageFooter>9:44 AM · Read</MessageFooter>
                        </MessageBody>
                    </Message>
                    <Message>
                        <Picture name="Theme Designer" number={88} />
                        <MessageBody>
                            <MessageContent variant="tinted">
                                <Loader
                                    variant="dots"
                                    label="Typing"
                                    className="size-6"
                                />
                            </MessageContent>
                        </MessageBody>
                    </Message>
                </Panel>
            </Plane>
        </Scene>
    );
}
