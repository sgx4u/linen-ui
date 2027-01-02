"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldModule } from "@/components/ui/field-module";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

export function InputFieldModuleDemo(): JSX.Element {
    const [visible, setVisible] = useState(false);

    return (
        <div className="grid w-full max-w-xl grid-cols-1 items-start gap-4 mobile:grid-cols-2">
            <FieldModule label="Component" required>
                <Input name="component" required placeholder="button" />
            </FieldModule>
            <FieldModule label="Publish token">
                {({ state, ...control }) => (
                    <InputGroup state={state}>
                        <InputGroupInput
                            {...control}
                            name="token"
                            type={visible ? "text" : "password"}
                            placeholder="Paste your npm token"
                        />
                        <InputGroupAddon place="end">
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label={
                                    visible ? "Hide token" : "Show token"
                                }
                                onClick={() => setVisible(!visible)}
                            >
                                <Icon
                                    name={visible ? "eye-off" : "eye"}
                                    size="sm"
                                />
                            </Button>
                        </InputGroupAddon>
                    </InputGroup>
                )}
            </FieldModule>
            <FieldModule
                label="Project name"
                hint="Looks good."
                hintProps={{ className: "text-success-dark" }}
            >
                <Input name="project" defaultValue="my-app" state="success" />
            </FieldModule>
            <FieldModule label="Docs site" error="Enter a valid URL.">
                <Input
                    name="website"
                    type="url"
                    placeholder="https://linen-ui.com"
                />
            </FieldModule>
        </div>
    );
}
