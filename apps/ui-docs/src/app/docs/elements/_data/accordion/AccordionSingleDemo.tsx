import type { JSX } from "react";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { CodeBlock } from "@/components/ui/code-block";

export function AccordionSingleDemo(): JSX.Element {
    return (
        <Accordion className="max-w-lg" defaultValue={["add"]}>
            <AccordionItem value="add">
                <AccordionTrigger>How do I add a component?</AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>
                        Set the project up once with the init command, then add
                        components by name:
                    </p>
                    <CodeBlock
                        code="npx linen-ui add accordion"
                        language="bash"
                        label="Command"
                        controls="copy"
                        defaultWrapped
                    />
                    <p>Other components it needs are added along with it.</p>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="update">
                <AccordionTrigger>
                    Will an update overwrite my changes?
                </AccordionTrigger>
                <AccordionContent className="text-sm">
                    No. A component you changed is kept as it is, unless you run
                    the command with the --overwrite flag. The diff command
                    shows what is different first.
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="remove">
                <AccordionTrigger>
                    Can I remove a component later?
                </AccordionTrigger>
                <AccordionContent className="text-sm">
                    Yes. The remove command deletes its files from your project,
                    and it also keeps a component you changed.
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
