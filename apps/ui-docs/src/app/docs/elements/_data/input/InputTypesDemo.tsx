import type { JSX } from "react";

import { Input } from "@/components/ui/input";

export function InputTypesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            <Input
                label="Email"
                name="input-type-email"
                type="email"
                placeholder="you@example.com"
            />
            <Input
                label="Website"
                name="input-type-url"
                type="url"
                placeholder="https://linen-ui.com"
            />
            <Input
                label="Password"
                name="input-type-password"
                type="password"
                autoComplete="new-password"
                placeholder="8 characters or more"
            />
            <Input
                label="Elements in a row"
                name="input-type-number"
                type="number"
                min={1}
                max={6}
                defaultValue={3}
            />
            <Input
                label="Day of the release"
                name="input-type-date"
                type="date"
                defaultValue="2027-01-01"
            />
            <Input label="Time" name="input-type-time" type="time" />
        </div>
    );
}
