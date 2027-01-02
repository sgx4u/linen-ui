"use client";

import { formatWifiQrText } from "@sgx4u/qr-code";
import { WifiIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import { QrCode } from "@/components/ui/qr-code";

export function QrCodeWifiDemo(): JSX.Element {
    const [name, setName] = useState("Linen UI guest");
    const [password, setPassword] = useState("pine-forest-fog");

    let wifi = " ";
    try {
        wifi = formatWifiQrText({ ssid: name, password });
    } catch {
        // The name or the password is not a possible one yet.
    }

    return (
        <div className="grid w-full max-w-xl grid-cols-1 items-center gap-6 mobile:grid-cols-[auto_1fr]">
            <QrCode
                text={wifi}
                label={`Joins the network ${name}`}
                className="mx-auto border"
            >
                <WifiIcon />
            </QrCode>
            <div className="space-y-4">
                <FieldModule label="Network">
                    <Input
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                        }}
                    />
                </FieldModule>
                <FieldModule label="Password">
                    <Input
                        value={password}
                        autoComplete="off"
                        onChange={(event) => {
                            setPassword(event.target.value);
                        }}
                    />
                </FieldModule>
            </div>
        </div>
    );
}
