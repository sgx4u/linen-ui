"use client";

import { type JSX, useState } from "react";
import { DownloadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    signatureToSvg,
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
} from "@/components/ui/signature-pad";

const INK = { penColor: "#111827", background: "#ffffff" };

function save(url: string, name: string): void {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
}

function svgUrl(value: string): string {
    const svg = signatureToSvg(value, INK);

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function savePng(value: string): Promise<void> {
    const image = new Image();
    image.src = svgUrl(value);
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 400;
    canvas.getContext("2d")?.drawImage(image, 0, 0, 1200, 400);
    save(canvas.toDataURL("image/png"), "signature.png");
}

export function SignaturePadDownloadDemo(): JSX.Element {
    const [value, setValue] = useState<string | null>(null);

    return (
        <SignaturePad
            label="Signature"
            value={value}
            onValueChange={setValue}
            className="mx-auto max-w-xl"
        >
            <SignaturePadArea />
            <div className="flex flex-wrap items-center gap-2">
                <SignaturePadClear />
                <Button
                    size="sm"
                    variant="outline"
                    className="ms-auto"
                    disabled={value === null}
                    onClick={() => save(svgUrl(value ?? ""), "signature.svg")}
                >
                    <DownloadIcon className="size-4" aria-hidden="true" />
                    SVG
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={value === null}
                    onClick={() => savePng(value ?? "")}
                >
                    <DownloadIcon className="size-4" aria-hidden="true" />
                    PNG
                </Button>
            </div>
        </SignaturePad>
    );
}
