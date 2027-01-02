import { expect, test } from "vitest";
import { mount } from "../mount.js";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "../../elements/accordion/react/accordion.js";
import { Button } from "../../elements/button/react/button.js";
import { Field, FieldError } from "../../elements/field/react/field.js";
import { Image } from "../../elements/image/react/image.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../elements/popover/react/popover.js";
import {
    Tooltip,
    TooltipTrigger,
} from "../../elements/tooltip/react/tooltip.js";

/** The element with this name. */
function slot(name: string): HTMLElement | null {
    return document.querySelector(`[data-slot="${name}"]`);
}

test("a Part drawn by another Component has its own name, and yours wins", () => {
    mount(
        <>
            <Accordion defaultValue={["a"]}>
                <AccordionItem value="a">
                    <AccordionTrigger>Shipping</AccordionTrigger>
                    <AccordionContent>Two days.</AccordionContent>
                </AccordionItem>
            </Accordion>
            <Tooltip>
                <TooltipTrigger>
                    <Button>Save</Button>
                </TooltipTrigger>
            </Tooltip>
            <Button data-slot="own">Send</Button>
        </>,
    );

    expect(slot("accordion-item")?.dataset["open"]).toBe("true");
    expect(slot("accordion-trigger")?.ariaExpanded).toBe("true");
    expect(slot("accordion-content")?.dataset["open"]).toBe("true");
    expect(slot("collapsible-trigger")).toBeNull();
    expect(slot("tooltip-trigger")?.tagName).toBe("BUTTON");
    expect(slot("tooltip")?.dataset["state"]).toBe("closed");
    expect(slot("own")?.textContent).toBe("Send");
});

test("a layer tells that it is open", () => {
    mount(
        <Popover defaultOpen>
            <PopoverTrigger>Filters</PopoverTrigger>
            <PopoverContent aria-label="Filters">Size</PopoverContent>
        </Popover>,
    );

    expect(slot("popover-trigger")?.ariaExpanded).toBe("true");
    expect(slot("popover-content")?.dataset["state"]).toBe("open");
});

test("an Image tells whether its picture loaded or failed", async () => {
    mount(
        <>
            <Image
                alt="Dot"
                className="good"
                src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA="
            />
            <Image
                alt="None"
                className="bad"
                src="data:image/png;base64,AAAA"
            />
        </>,
    );

    await expect
        .poll(
            () =>
                document.querySelector<HTMLElement>(".good")?.dataset["state"],
        )
        .toBe("loaded");
    await expect
        .poll(
            () => document.querySelector<HTMLElement>(".bad")?.dataset["state"],
        )
        .toBe("failed");
});

test("a Field with an error is invalid", () => {
    mount(
        <Field>
            <FieldError>Too short</FieldError>
        </Field>,
    );

    expect(slot("field")?.dataset["invalid"]).toBe("true");
});
