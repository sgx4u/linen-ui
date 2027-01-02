import type { JSX } from "react";
import { CopyIcon, PencilIcon, Share2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export function ButtonGroupDefaultDemo(): JSX.Element {
    return (
        <ButtonGroup label="Page actions">
            <Button variant="outline">
                <PencilIcon aria-hidden="true" />
                Edit
            </Button>
            <Button variant="outline">
                <CopyIcon aria-hidden="true" />
                Copy
            </Button>
            <Button variant="outline">
                <Share2Icon aria-hidden="true" />
                Share
            </Button>
        </ButtonGroup>
    );
}
