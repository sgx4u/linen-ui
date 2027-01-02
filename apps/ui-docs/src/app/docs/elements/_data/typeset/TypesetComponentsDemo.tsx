import type { JSX } from "react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Typeset } from "@/components/ui/typeset";

export function TypesetComponentsDemo(): JSX.Element {
    return (
        <Typeset size="sm" className="w-full max-w-lg">
            <h2>Components keep their own look</h2>
            <p>
                The rules are for plain HTML only. A component in the middle of
                an article gets its space, and nothing else changes.
            </p>
            <CodeBlock
                code={`import { Button } from "@/components/ui/button";`}
            />
            <Alert role="note">
                <AlertIcon />
                <AlertContent>
                    <AlertTitle>No class to undo</AlertTitle>
                    <AlertDescription>
                        This Alert looks the same outside of the article.
                    </AlertDescription>
                </AlertContent>
            </Alert>
            <p>The words go on after it, with the same space as before.</p>
            <Button variant="outline">A Button in the text</Button>
        </Typeset>
    );
}
