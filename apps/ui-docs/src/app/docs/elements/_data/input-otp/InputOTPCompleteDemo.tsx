"use client";

import { type JSX, useState } from "react";

import { Image } from "@/components/ui/image";
import { InputOtp } from "@/components/ui/input-otp";
import { URLS } from "@/constants/url.constant";

const PROJECTS = [
    { code: "LAKE24", name: "Docs website", file: "56.webp" },
    { code: "ROSE07", name: "Theme editor", file: "7.webp" },
];

export function InputOTPCompleteDemo(): JSX.Element {
    const [code, setCode] = useState("");
    const [entered, setEntered] = useState("");
    const project = PROJECTS.find((one) => one.code === entered);

    return (
        <div className="flex flex-col items-center gap-3">
            <InputOtp
                label="Invite code"
                characters="letters-and-digits"
                value={code}
                state={entered !== "" && !project ? "danger" : "none"}
                aria-describedby="input-otp-invite"
                onValueChange={(next) => {
                    setCode(next.toUpperCase());
                    setEntered("");
                }}
                onComplete={(next) => setEntered(next.toUpperCase())}
            />
            <div id="input-otp-invite" role="status" className="text-sm">
                {project ? (
                    <div className="flex items-center gap-1.5 rounded-xl bg-muted-accent p-3 pe-6">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${project.file}`}
                            alt=""
                            className="h-12 w-16 rounded-md"
                        />
                        <p>
                            <span className="block text-muted-foreground">
                                You are invited to
                            </span>
                            <span className="font-medium">{project.name}</span>
                        </p>
                    </div>
                ) : (
                    <p className="text-muted-foreground">
                        {entered === ""
                            ? "Type or paste LAKE24 or ROSE07."
                            : "No project has this code."}
                    </p>
                )}
            </div>
        </div>
    );
}
