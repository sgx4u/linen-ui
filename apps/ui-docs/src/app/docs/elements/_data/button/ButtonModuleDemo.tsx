"use client";

import type { JSX } from "react";

import { ButtonModule } from "@/components/ui/button-module";

const wait = (milliseconds: number): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });

const work = (): Promise<void> => wait(2500);

export function ButtonModuleDemo(): JSX.Element {
    const upload = async (
        _event: unknown,
        report: (value: number) => void,
    ): Promise<void> => {
        for (let value = 0; value <= 100; value += 10) {
            report(value);
            await wait(200);
        }
    };

    return (
        <div className="grid w-full max-w-183 grid-cols-2 gap-2 *:text-sm tablet:grid-cols-4">
            <ButtonModule size="lg" buttonVariant="outline" onClick={work}>
                Loading
            </ButtonModule>
            <ButtonModule
                variant="progress"
                size="lg"
                buttonVariant="secondary"
                progressWidth="100%"
                className="text-sm"
                onClick={upload}
            >
                Progress
            </ButtonModule>
            <ButtonModule
                variant="copy"
                size="lg"
                buttonVariant="outline"
                text="Hello from Linen UI"
            />
            <ButtonModule variant="download" size="lg" onClick={work} />
            <ButtonModule
                variant="upload"
                size="lg"
                buttonVariant="success"
                onClick={work}
            />
            <ButtonModule
                variant="refresh"
                size="lg"
                buttonVariant="outline"
                onClick={work}
            />
            <ButtonModule
                variant="send"
                size="lg"
                buttonVariant="secondary"
                onClick={work}
            />
            <ButtonModule
                variant="save"
                size="lg"
                buttonVariant="success"
                onClick={work}
            />
            <ButtonModule
                variant="edit"
                size="lg"
                buttonVariant="outline"
                onClick={work}
            />
            <ButtonModule variant="add" size="lg" onClick={work} />
            <ButtonModule
                variant="search"
                size="lg"
                buttonVariant="outline"
                onClick={work}
            />
            <ButtonModule
                variant="share"
                size="lg"
                buttonVariant="secondary"
                onClick={work}
            />
            <ButtonModule
                variant="print"
                size="lg"
                buttonVariant="outline"
                onClick={work}
            />
            <ButtonModule
                variant="notify"
                size="lg"
                buttonVariant="warn"
                onClick={work}
            />
            <ButtonModule variant="cart" size="lg" onClick={work} />
            <ButtonModule
                variant="pay"
                size="lg"
                buttonVariant="success"
                onClick={work}
            />
            <ButtonModule variant="next" size="lg" onClick={work} />
            <ButtonModule
                variant="logout"
                size="lg"
                buttonVariant="outline"
                onClick={work}
            />
            <ButtonModule variant="delete" size="lg" onClick={work} />
            <ButtonModule
                variant="cancel"
                size="lg"
                buttonVariant="danger-light"
            />
        </div>
    );
}
