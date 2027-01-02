"use client";

import { type JSX, useState } from "react";

import { SelectModule } from "@/components/ui/select-module";

const PAGES = ["Button", "Card", "Dialog", "Input"];

export function SelectStatesDemo(): JSX.Element {
    const [page, setPage] = useState("");

    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 tablet:grid-cols-2">
            <div className="space-y-1.5">
                <SelectModule
                    label="Page with the problem"
                    placeholder="Select a page"
                    options={PAGES}
                    value={page}
                    onValueChange={setPage}
                    state={page ? "success" : "danger"}
                    aria-describedby="select-page-help"
                />
                <p
                    id="select-page-help"
                    className={page ? "text-sm" : "text-sm text-danger-dark"}
                >
                    {page ? "Thank you" : "Choose a page first"}
                </p>
            </div>
            <SelectModule
                label="Version"
                options={["v1.0.0"]}
                defaultValue="v1.0.0"
                disabled
            />
        </div>
    );
}
