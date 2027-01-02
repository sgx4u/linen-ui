"use client";

import { type JSX, useState } from "react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/components/ui/link";
import { Slider } from "@/components/ui/slider";

export function BreadcrumbCollapseDemo(): JSX.Element {
    const [width, setWidth] = useState(65);

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-6">
            {/* The steps that do not fit in the box go behind the dots. */}
            <div className="w-full">
                <div
                    className="mx-auto min-w-56"
                    style={{ width: `${width}%` }}
                >
                    <Breadcrumb className="justify-center">
                        <BreadcrumbItem>
                            <Link href="/">Home</Link>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <Link href="/docs">Docs</Link>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <Link href="/docs/installation">Setup</Link>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <Link href="/docs/components">Components</Link>
                        </BreadcrumbItem>
                        <BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <span aria-current="page" className="font-semibold">
                                Dropdown Menu
                            </span>
                        </BreadcrumbItem>
                    </Breadcrumb>
                </div>
            </div>

            <div className="w-64 max-w-full">
                <Slider
                    label="Width"
                    min={40}
                    max={100}
                    value={width}
                    onValueChange={(value) => setWidth(value as number)}
                />
            </div>
        </div>
    );
}
