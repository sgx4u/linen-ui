import type { JSX } from "react";
import { RocketIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkpoint } from "@/components/ui/checkpoint";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";

import { Cursor, Panel, Plane, Scene } from "../frame";

function Turn({
    question,
    answer,
}: {
    question: string;
    answer: string;
}): JSX.Element {
    return (
        <>
            <Message align="end">
                <MessageBody>
                    <MessageContent>{question}</MessageContent>
                </MessageBody>
            </Message>
            <Message>
                <MessageBody>
                    <MessageContent variant="ghost" className="py-0">
                        {answer}
                    </MessageContent>
                </MessageBody>
            </Message>
        </>
    );
}

export default function CheckpointScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={1} pattern="lines">
            <Plane x={600} y={338} width={440} scale={1.9}>
                <Panel className="space-y-3 bg-background p-6">
                    <Turn
                        question="Add a publish button."
                        answer="Added it with the outline look."
                    />
                    <Checkpoint label="Outline button" onRestore={() => {}} />
                    <Turn
                        question="Make it stand out."
                        answer="It is filled now and has a rocket."
                    />
                    <div className="flex justify-center">
                        <Button>
                            <RocketIcon />
                            Publish
                        </Button>
                    </div>
                    <Checkpoint label="Filled, with an icon" current />
                </Panel>
            </Plane>
            <Cursor x={752} y={262} />
        </Scene>
    );
}
