"use client";

import { formatQrCodeSvg } from "@sgx4u/qr-code";
import { DownloadIcon } from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";

const LINK = "https://linen-ui.com/docs/installation";

export function QrCodeDownloadDemo(): JSX.Element {
    function save(): void {
        const svg = formatQrCodeSvg({ text: LINK, title: "Install linen-ui" });
        if (svg === undefined) return;

        const url = URL.createObjectURL(
            new Blob([svg], { type: "image/svg+xml" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "install.svg";
        link.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="flex flex-col items-center gap-3">
            <QrCode
                text={LINK}
                label="Opens the installation guide"
                className="border"
            />
            <Button variant="outline" onClick={save}>
                <DownloadIcon aria-hidden="true" />
                Save as SVG
            </Button>
        </div>
    );
}
