import type { JSX } from "react";
import Link from "next/link";

import {
    Alert,
    AlertActions,
    AlertClose,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlertDefaultDemo(): JSX.Element {
    return (
        <Alert status="info" role="note" className="max-w-lg">
            <AlertIcon />
            <AlertContent>
                <AlertTitle>You own every file you add</AlertTitle>
                <AlertDescription>
                    The command copies the source of each component into your
                    project, so you can change anything in it.
                </AlertDescription>
                <AlertActions>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/docs/commands">See the commands</Link>
                    </Button>
                </AlertActions>
            </AlertContent>
            <AlertClose />
        </Alert>
    );
}
