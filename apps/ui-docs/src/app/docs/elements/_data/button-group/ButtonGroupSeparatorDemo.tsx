import type { JSX } from "react";
import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    BoldIcon,
    Redo2Icon,
    Undo2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupSeparator,
} from "@/components/ui/button-group";

export function ButtonGroupSeparatorDemo(): JSX.Element {
    return (
        <ButtonGroup label="Text tools">
            <Button variant="outline" size="icon" aria-label="Bold">
                <BoldIcon aria-hidden="true" />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline" size="icon" aria-label="Align left">
                <AlignLeftIcon aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Align center">
                <AlignCenterIcon aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Align right">
                <AlignRightIcon aria-hidden="true" />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline" size="icon" aria-label="Undo">
                <Undo2Icon aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Redo">
                <Redo2Icon aria-hidden="true" />
            </Button>
        </ButtonGroup>
    );
}
