import type { JSX } from "react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupDefaultDemo(): JSX.Element {
    return (
        <RadioGroup label="Theme" labelHidden name="theme" defaultValue="light">
            <RadioGroupItem value="light">Light</RadioGroupItem>
            <RadioGroupItem value="dark">Dark</RadioGroupItem>
            <RadioGroupItem value="system">System</RadioGroupItem>
        </RadioGroup>
    );
}
