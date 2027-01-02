import type { JSX } from "react";
import { GlobeIcon, PaperclipIcon, SearchIcon, SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function InputGroupScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={4} pattern="dots">
            <Plane x={600} y={338} width={440} scale={2.2}>
                <Panel className="space-y-4 p-6">
                    <InputGroup size="lg">
                        <InputGroupAddon>
                            <SearchIcon className="size-5" />
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label="Search"
                            placeholder="Search components"
                        />
                        <InputGroupAddon place="end">
                            <KeyboardShortcut keys="mod+k" variant="filled" />
                        </InputGroupAddon>
                    </InputGroup>
                    <InputGroup size="lg">
                        <InputGroupAddon className="border-e pe-3">
                            <GlobeIcon className="size-4" /> https://
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label="Address"
                            defaultValue="linen-ui.com"
                        />
                        <InputGroupAddon place="end" className="pe-1.5">
                            <Button size="sm">Copy</Button>
                        </InputGroupAddon>
                    </InputGroup>
                    <InputGroup size="lg">
                        <InputGroupTextarea
                            aria-label="Review note"
                            rows={2}
                            defaultValue="The dark theme looks great. Ship it!"
                        />
                        <InputGroupAddon place="bottom">
                            <PaperclipIcon className="size-4" />
                            theme.css
                            <Button size="sm" className="ms-auto">
                                <SendIcon /> Send
                            </Button>
                        </InputGroupAddon>
                    </InputGroup>
                </Panel>
            </Plane>
            <Cursor x={975} y={322} />
        </Scene>
    );
}
