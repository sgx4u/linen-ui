"use client";

import { type JSX, useState } from "react";

import { MaskInput } from "@/components/ui/mask-input";
import { Text } from "@/components/ui/text";

export function InputMaskModuleDemo(): JSX.Element {
    const [key, setKey] = useState("");

    return (
        <div className="grid w-full max-w-xl gap-4 mobile:grid-cols-2">
            <MaskInput
                label="Date"
                mask="##/##/####"
                placeholder="DD/MM/YYYY"
            />
            <MaskInput label="Time" mask="##:##" placeholder="HH:MM" />
            <MaskInput
                label="Card number"
                mask="#### #### #### ####"
                placeholder="1234 1234 1234 1234"
                autoComplete="cc-number"
            />
            <MaskInput
                label="License key"
                mask="AAAA-****-****"
                placeholder="DOCS-XXXX-XXXX"
                autoCapitalize="characters"
                autoComplete="off"
                onValueChange={(_, raw) => setKey(raw)}
            />
            <Text variant="small" color="muted" className="mobile:col-start-2">
                {key.length} of 12 characters
            </Text>
        </div>
    );
}
