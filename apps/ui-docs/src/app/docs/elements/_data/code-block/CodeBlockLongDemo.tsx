import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const code = `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

const elements = ["Button", "Card", "Dialog", "Tabs"];

export function ElementPicker() {
    const [query, setQuery] = useState("");
    const [chosen, setChosen] = useState<string[]>([]);

    const found = elements.filter((name) =>
        name.toLowerCase().includes(query.toLowerCase()),
    );

    const toggle = (name: string, isOn: boolean) => {
        setChosen(
            isOn
                ? [...chosen, name]
                : chosen.filter((one) => one !== name),
        );
    };

    return (
        <form className="flex flex-col gap-3">
            <Input
                aria-label="Find an element"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            {found.map((name) => (
                <Checkbox
                    key={name}
                    label={name}
                    checked={chosen.includes(name)}
                    onCheckedChange={(isOn) => toggle(name, isOn)}
                />
            ))}
            <Button type="submit" disabled={chosen.length === 0}>
                Add {chosen.length} elements
            </Button>
        </form>
    );
}`;

export function CodeBlockLongDemo(): JSX.Element {
    return <CodeBlock code={code} lineNumbers className="w-full max-w-xl" />;
}
