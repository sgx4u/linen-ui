import type { JSX } from "react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

export function InputGroupTextDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 mobile:grid-cols-2">
            <div className="flex flex-col gap-1.5 mobile:col-span-2">
                <Label htmlFor="input-group-address">Address</Label>
                <InputGroup>
                    <InputGroupAddon>https://</InputGroupAddon>
                    <InputGroupInput
                        id="input-group-address"
                        name="input-group-address"
                        defaultValue="my-docs-site"
                        className="ps-1"
                    />
                    <InputGroupAddon place="end">.example.com</InputGroupAddon>
                </InputGroup>
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="input-group-width">Width of the page</Label>
                <InputGroup>
                    <InputGroupInput
                        id="input-group-width"
                        name="input-group-width"
                        inputMode="numeric"
                        defaultValue="1200"
                    />
                    <InputGroupAddon place="end">px</InputGroupAddon>
                </InputGroup>
            </div>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="input-group-quality">Picture quality</Label>
                <InputGroup>
                    <InputGroupInput
                        id="input-group-quality"
                        name="input-group-quality"
                        inputMode="numeric"
                        defaultValue="80"
                    />
                    <InputGroupAddon place="end">%</InputGroupAddon>
                </InputGroup>
            </div>
        </div>
    );
}
