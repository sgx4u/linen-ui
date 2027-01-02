import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import { CollapsibleModule } from "@/components/ui/collapsible-module";

export function CollapsibleModuleDemo(): JSX.Element {
    return (
        <CollapsibleModule
            title="How do I add a component?"
            triggerVariant="outline"
            defaultOpen
            className="max-w-md"
            contentProps={{ className: "px-0 py-3" }}
        >
            <CodeBlock
                code="pnpm dlx linen-ui@latest add button"
                language="bash"
                label="Command"
                controls="copy"
            />
        </CollapsibleModule>
    );
}
