import type { JSX } from "react";
import { CopyIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const FACTS = [
    ["Project", "Docs website"],
    ["Branch", "develop"],
    ["Owner", "Docs Writer"],
    ["Release day", "18 January 2027"],
];

export default function DescriptionListScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={3} pattern="lines">
            <Plane x={600} y={350} width={540} scale={1.6} rotate={6}>
                <Card className={FLOAT_SHADOW}>
                    <CardTitle>linen-ui</CardTitle>
                    <DescriptionList columns={2} divided>
                        {FACTS.map(([term, details]) => (
                            <DescriptionListItem key={term}>
                                <DescriptionListTerm>
                                    {term}
                                </DescriptionListTerm>
                                <DescriptionListDetails className="font-medium">
                                    {details}
                                </DescriptionListDetails>
                            </DescriptionListItem>
                        ))}
                        <DescriptionListItem>
                            <DescriptionListTerm>Themes</DescriptionListTerm>
                            <DescriptionListDetails className="flex gap-1.5">
                                <Badge variant="outline">Light</Badge>
                                <Badge variant="outline">Dark</Badge>
                            </DescriptionListDetails>
                        </DescriptionListItem>
                        <DescriptionListItem>
                            <DescriptionListTerm>Status</DescriptionListTerm>
                            <DescriptionListDetails>
                                <Badge variant="success-light">Published</Badge>
                            </DescriptionListDetails>
                        </DescriptionListItem>
                    </DescriptionList>
                    <DescriptionList divided>
                        <DescriptionListItem>
                            <DescriptionListTerm>Install</DescriptionListTerm>
                            <DescriptionListDetails className="flex items-center justify-between gap-3">
                                <code>npx linen-ui init</code>
                                <Button
                                    variant="outline"
                                    size="icon-sm"
                                    aria-label="Copy the command"
                                >
                                    <CopyIcon />
                                </Button>
                            </DescriptionListDetails>
                        </DescriptionListItem>
                    </DescriptionList>
                </Card>
            </Plane>
            <Cursor x={945} y={602} />
        </Scene>
    );
}
