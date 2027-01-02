import type { JSX } from "react";

import { CodeDiff } from "@/components/ui/code-diff";

const before = `import { Button } from "@/components/ui/button";

export function SaveButton({ onSave }: { onSave: () => void }) {
    return (
        <Button variant="outline" onClick={onSave}>
            Save
        </Button>
    );
}
`;

const after = `import { SaveIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SaveButton({ onSave }: { onSave: () => void }) {
    return (
        <Button size="sm" onClick={onSave}>
            <SaveIcon aria-hidden="true" />
            Save the theme
        </Button>
    );
}
`;

export function CodeDiffDefaultDemo(): JSX.Element {
    return (
        <CodeDiff
            before={before}
            after={after}
            fileName="save-button.tsx"
            className="w-full max-w-2xl"
        />
    );
}
