import { createElement, type MouseEvent } from "react";
import { expect, test } from "vitest";
import { Button } from "../button.js";

test("outline is a Button variant", () => {
    const element = createElement(Button, {
        variant: "outline",
        size: "lg",
        children: "Save",
    });

    expect(element.props.variant).toBe("outline");

    createElement(Button, {
        // @ts-expect-error "round" is not a Button variant
        variant: "round",
        children: "Save",
    });
    createElement(Button, {
        // The event is that of a native button.
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
            event.preventDefault();
        },
        children: "Save",
    });
});
