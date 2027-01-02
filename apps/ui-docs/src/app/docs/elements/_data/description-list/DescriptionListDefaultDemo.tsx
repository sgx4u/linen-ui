import type { JSX } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

export function DescriptionListDefaultDemo(): JSX.Element {
    return (
        <Card className="w-full max-w-xl">
            <CardTitle>linen-ui</CardTitle>
            <CardDescription>What you get with the package.</CardDescription>

            <DescriptionList columns={2} divided>
                <DescriptionListItem>
                    <DescriptionListTerm>License</DescriptionListTerm>
                    <DescriptionListDetails>MIT</DescriptionListDetails>
                </DescriptionListItem>
                <DescriptionListItem>
                    <DescriptionListTerm>Framework</DescriptionListTerm>
                    <DescriptionListDetails>React 19</DescriptionListDetails>
                </DescriptionListItem>
                <DescriptionListItem>
                    <DescriptionListTerm>Styling</DescriptionListTerm>
                    <DescriptionListDetails>
                        Tailwind CSS 4
                    </DescriptionListDetails>
                </DescriptionListItem>
                <DescriptionListItem>
                    <DescriptionListTerm>Themes</DescriptionListTerm>
                    <DescriptionListDetails className="flex flex-wrap gap-2">
                        <Badge variant="outline">Light</Badge>
                        <Badge variant="outline">Dark</Badge>
                    </DescriptionListDetails>
                </DescriptionListItem>
                <DescriptionListItem>
                    <DescriptionListTerm>Install</DescriptionListTerm>
                    <DescriptionListDetails className="font-mono">
                        npm install linen-ui
                    </DescriptionListDetails>
                </DescriptionListItem>
                <DescriptionListItem>
                    <DescriptionListTerm>Guide</DescriptionListTerm>
                    <DescriptionListDetails>
                        <Link
                            href="/docs/installation"
                            className="text-primary underline underline-offset-4"
                        >
                            Installation
                        </Link>
                    </DescriptionListDetails>
                </DescriptionListItem>
            </DescriptionList>
        </Card>
    );
}
