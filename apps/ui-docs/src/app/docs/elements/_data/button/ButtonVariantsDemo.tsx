import type { JSX } from "react";

import { Button } from "@/components/ui/button";

export function ButtonVariantsDemo(): JSX.Element {
    return (
        <div className="@container w-full">
            <div className="grid grid-cols-3 justify-center gap-2 @mobile:grid-cols-6">
                <div className="flex flex-col gap-2">
                    <Button variant="primary">Primary</Button>
                    <Button variant="primary-ghost">Ghost</Button>
                    <Button variant="primary-light">Light</Button>
                    <Button variant="primary-outline">Outline</Button>
                </div>
                <div className="flex flex-col gap-2">
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="secondary-ghost">Ghost</Button>
                    <Button variant="secondary-light">Light</Button>
                    <Button variant="secondary-outline">Outline</Button>
                </div>
                <div className="flex flex-col gap-2">
                    <Button variant="success">Success</Button>
                    <Button variant="success-ghost">Ghost</Button>
                    <Button variant="success-light">Light</Button>
                    <Button variant="success-outline">Outline</Button>
                </div>
                <div className="flex flex-col gap-2">
                    <Button variant="warn">Warn</Button>
                    <Button variant="warn-ghost">Ghost</Button>
                    <Button variant="warn-light">Light</Button>
                    <Button variant="warn-outline">Outline</Button>
                </div>
                <div className="flex flex-col gap-2">
                    <Button variant="danger">Danger</Button>
                    <Button variant="danger-ghost">Ghost</Button>
                    <Button variant="danger-light">Light</Button>
                    <Button variant="danger-outline">Outline</Button>
                </div>
                <div className="flex flex-col gap-2">
                    <Button variant="muted">Muted</Button>
                    <Button variant="muted-ghost">Ghost</Button>
                    <Button variant="muted-light">Light</Button>
                    <Button variant="muted-outline">Outline</Button>
                </div>
            </div>
            <div className="mbs-2 grid grid-cols-6 gap-2 *:col-span-2 *:nth-[n+4]:col-span-3 @mobile:grid-cols-5 @mobile:*:col-span-1 @mobile:*:nth-[n+4]:col-span-1">
                <Button variant="link">Link</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="dark">Dark</Button>
                <Button disabled>Disabled</Button>
            </div>
        </div>
    );
}
