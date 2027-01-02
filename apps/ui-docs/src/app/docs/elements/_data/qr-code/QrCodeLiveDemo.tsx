"use client";

import { type JSX, useState } from "react";

import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import { QrCode } from "@/components/ui/qr-code";

export function QrCodeLiveDemo(): JSX.Element {
    const [link, setLink] = useState("https://linen-ui.com/docs/components");

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <QrCode
                text={link || " "}
                label={`Opens ${link}`}
                className="border"
            />
            <FieldModule label="Link" className="w-full">
                <Input
                    type="url"
                    value={link}
                    maxLength={300}
                    onChange={(event) => {
                        setLink(event.target.value);
                    }}
                />
            </FieldModule>
        </div>
    );
}
