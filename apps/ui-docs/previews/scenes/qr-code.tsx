import type { JSX } from "react";
import { BlocksIcon, ScanLineIcon } from "lucide-react";

import { QrCode } from "@/components/ui/qr-code";

import { FLOAT_SHADOW, Panel, Plane, Scene, nature } from "../frame";

export default function QrCodeScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={2} pattern="dots">
            <Plane x={210} y={400} scale={2} rotate={-12} blur={2}>
                <QrCode
                    text="https://linen-ui.com/docs/styling"
                    label="Opens the styling guide"
                    shape="dots"
                    className={`border ${FLOAT_SHADOW}`}
                >
                    <img
                        src={nature(24)}
                        alt=""
                        className="size-full rounded-sm object-cover"
                    />
                </QrCode>
            </Plane>
            <Plane x={690} y={338} scale={2.05} rotate={4}>
                <Panel className="flex flex-col items-center gap-3">
                    <QrCode
                        text="https://linen-ui.com"
                        label="Opens linen-ui.com"
                        size="lg"
                        className="border"
                    >
                        <BlocksIcon />
                    </QrCode>
                    <p className="flex items-center gap-2 text-sm font-medium">
                        <ScanLineIcon className="size-4" />
                        Scan to open the docs
                    </p>
                </Panel>
            </Plane>
        </Scene>
    );
}
