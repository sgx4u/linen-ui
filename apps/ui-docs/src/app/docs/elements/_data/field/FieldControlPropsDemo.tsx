"use client";

import { type JSX, useState } from "react";
import { CircleCheckIcon, EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
} from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

export function FieldControlPropsDemo(): JSX.Element {
    const [site, setSite] = useState("linen-ui.com/my docs");
    const [password, setPassword] = useState("moss-and-rain");
    const [isShown, setIsShown] = useState(false);
    const ToggleIcon = isShown ? EyeOffIcon : EyeIcon;

    return (
        <div className="flex w-full max-w-md flex-col gap-4">
            <Field required>
                <FieldLabel>Website</FieldLabel>
                <FieldControl>
                    {/* The group shows the state, and the input gets the rest:
                        id, aria-describedby and aria-required. */}
                    {({ state, ...control }) => (
                        <InputGroup state={state}>
                            <InputGroupAddon>https://</InputGroupAddon>
                            <InputGroupInput
                                {...control}
                                aria-invalid={state === "danger" || undefined}
                                name="website"
                                value={site}
                                onChange={(event) =>
                                    setSite(event.target.value)
                                }
                            />
                            {state === "none" && (
                                <InputGroupAddon place="end">
                                    <CircleCheckIcon
                                        className="size-4 text-success-dark"
                                        aria-hidden="true"
                                    />
                                </InputGroupAddon>
                            )}
                        </InputGroup>
                    )}
                </FieldControl>
                <FieldHint>The address of your docs site.</FieldHint>
                <FieldError>
                    {site.trim() === ""
                        ? "Type the address of your site."
                        : site.includes(" ") && "Leave out the spaces."}
                </FieldError>
            </Field>
            <Field required>
                <FieldLabel>Preview password</FieldLabel>
                <FieldControl>
                    {({ state, ...control }) => (
                        <InputGroup state={state}>
                            <InputGroupInput
                                {...control}
                                aria-invalid={state === "danger" || undefined}
                                name="preview-password"
                                type={isShown ? "text" : "password"}
                                autoComplete="off"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                            <InputGroupAddon place="end">
                                <Button
                                    size="icon-xs"
                                    variant="ghost"
                                    aria-label={
                                        isShown
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() => setIsShown(!isShown)}
                                >
                                    <ToggleIcon aria-hidden="true" />
                                </Button>
                            </InputGroupAddon>
                        </InputGroup>
                    )}
                </FieldControl>
                <FieldHint>
                    People need it to see your site before it is public.
                </FieldHint>
                <FieldError>
                    {password.length < 8 && "Use 8 characters or more."}
                </FieldError>
            </Field>
        </div>
    );
}
