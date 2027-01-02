import type { JSX } from "react";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
    SignaturePadUndo,
} from "@/components/ui/signature-pad";

import { Cursor, Panel, Plane, Scene } from "../frame";

// A flourish in the box of 600 by 200.
const SIGNATURE = "M70 140C90 90 125 40 140 48C160 60 95 165 105 170C120 175 150 105 170 100C185 98 160 145 178 145C195 145 210 105 225 108C238 112 215 148 232 146C250 144 262 110 276 112C288 116 270 145 290 142C330 135 355 40 340 38C320 40 310 160 335 158C355 156 375 108 392 110C405 115 388 148 408 146C430 142 450 115 462 118C470 125 462 145 480 140C500 134 515 125 530 112M90 182C220 168 380 172 500 158";

export default function SignaturePadScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={2} pattern="lines">
            <Plane x={600} y={345} width={440} scale={2.05} rotate={4}>
                <Panel className="space-y-4">
                    <p className="font-semibold">Approve the docs release</p>
                    <SignaturePad
                        label="Sign as Code Reviewer"
                        defaultValue={SIGNATURE}
                    >
                        <SignaturePadArea />
                        <div className="flex items-center gap-2">
                            <SignaturePadUndo />
                            <SignaturePadClear />
                            <Button className="ms-auto">
                                <CheckIcon className="size-4" /> Approve
                            </Button>
                        </div>
                    </SignaturePad>
                </Panel>
            </Plane>
            <Cursor x={905} y={385} />
        </Scene>
    );
}
