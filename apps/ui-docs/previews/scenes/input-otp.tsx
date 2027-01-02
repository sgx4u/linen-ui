import type { JSX } from "react";
import { MailOpenIcon } from "lucide-react";

import { InputOtp } from "@/components/ui/input-otp";

import { Panel, Plane, Scene } from "../frame";

export const actions = [{ type: "click", target: "input" }] as const;

export default function InputOtpScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="rings">
            <Plane x={600} y={338} scale={2.45}>
                <Panel className="flex flex-col items-center gap-4 px-8 py-6">
                    <span className="rounded-full bg-muted-accent p-3">
                        <MailOpenIcon className="size-6" />
                    </span>
                    <p className="text-lg leading-6 font-semibold">
                        Enter your code
                    </p>
                    <InputOtp
                        label="Code"
                        labelHidden
                        size="lg"
                        defaultValue="2468"
                    />
                    <p className="text-sm text-muted-foreground">
                        Sent to your email
                    </p>
                </Panel>
            </Plane>
        </Scene>
    );
}
