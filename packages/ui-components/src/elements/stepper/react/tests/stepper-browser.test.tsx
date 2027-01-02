import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { stepperDefinition } from "../../core/stepper-definition.js";
import { mount } from "../../../../tests/mount.js";
import { StepModule } from "../../../../modules/stepper-module/react/step-module.js";
import { Stepper, type StepperPropsType } from "../stepper.js";
import {
    StepContent,
    StepDescription,
    StepIndicator,
    StepRail,
    Step,
    StepSeparator,
    StepTitle,
    StepTrigger,
} from "../step.js";

const checkout = (props: StepperPropsType) => (
    <Stepper {...props}>
        <StepModule title="Cart" />
        <StepModule title="Address">Where we send it.</StepModule>
        <StepModule title="Payment" icon="$" />
    </Stepper>
);

const steps = (host: HTMLElement): HTMLElement[] => [
    ...host.querySelectorAll<HTMLElement>("li"),
];
const currentOf = (host: HTMLElement): number =>
    steps(host).findIndex((step) => step.ariaCurrent === "step");

test("the steps before the current one are done, and the others show their number or icon", () => {
    const { host } = mount(checkout({ defaultValue: 1 }));
    const [cart, address, payment] = steps(host);

    expect(host.querySelector("ol[role=list]")).not.toBeNull();
    expect(currentOf(host)).toBe(1);
    expect(cart?.textContent).toBe("Done: Cart");
    expect(cart?.querySelector("svg")).not.toBeNull();
    expect(address?.textContent).toBe("2AddressWhere we send it.");
    expect(payment?.textContent).toBe("$Payment");
    expect(host.querySelector("button")).toBeNull();
    expect(conformanceOf(stepperDefinition).run({ root: host })).toEqual([]);
});

test.each([false, true])(
    "an icon of false leaves the marker its number, interactive %s",
    (interactive) => {
        const { host } = mount(
            <Stepper interactive={interactive}>
                <StepModule title="Pay" icon={false} />
            </Stepper>,
        );

        expect(host.querySelector("li")?.textContent).toBe("1Pay");
    },
);

test("the number of steps means that all are done", () => {
    const { host } = mount(checkout({ value: 3, orientation: "vertical" }));

    expect(currentOf(host)).toBe(-1);
    expect(
        steps(host).every((step) => step.textContent.includes("Done: ")),
    ).toBe(true);
});

test("an interactive Stepper goes to the step whose marker is pressed", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(checkout({ interactive: true, onValueChange }));
    expect(currentOf(host)).toBe(0);

    await userEvent.click(
        page.getByRole("button", { name: "Go to step 3, Payment" }),
    );

    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(currentOf(host)).toBe(2);
});

test("a parent decides which step is current", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        checkout({ interactive: true, value: 0, onValueChange }),
    );

    await userEvent.click(
        page.getByRole("button", { name: "Go to step 2, Address" }),
    );

    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(currentOf(host)).toBe(0);
});

test("a step composed by hand goes where its trigger says, unless preventDefault stops it", async () => {
    let keep = true;
    const { host } = mount(
        <Stepper interactive id="steps" className="p-9">
            <Step data-kind="first">
                <StepRail>
                    <StepIndicator />
                    <StepSeparator className="w-9" />
                </StepRail>
                <StepContent>
                    <StepTitle className="text-xl">Cart</StepTitle>
                    <StepDescription lang="en">Two chairs.</StepDescription>
                </StepContent>
            </Step>
            <Step>
                <StepRail>
                    <StepTrigger
                        onClick={(event) => {
                            if (keep) event.preventDefault();
                        }}
                    />
                    <StepSeparator />
                </StepRail>
            </Step>
        </Stepper>,
    );
    const trigger = page.getByRole("button", { name: "Go to step 2" });

    await userEvent.click(trigger);
    expect(currentOf(host)).toBe(0);
    keep = false;
    await userEvent.click(trigger);

    expect(currentOf(host)).toBe(1);
    expect(host.querySelector("#steps")?.className).toContain("p-9");
    expect(host.querySelector("[data-kind=first] .w-9")).not.toBeNull();
    expect(host.querySelector("p")?.className).toContain("text-xl");
    expect(host.querySelector("[lang]")?.textContent).toBe("Two chairs.");
    expect(steps(host)[1]?.querySelectorAll("span")).toHaveLength(0);
});

test("a trigger is disabled in a Stepper that is not interactive, and a Part needs a Stepper", () => {
    const { host } = mount(
        <Stepper>
            <Step>
                <StepTrigger>A</StepTrigger>
            </Step>
        </Stepper>,
    );

    expect(host.querySelector("button")?.disabled).toBe(true);
    expect(() => renderToStaticMarkup(<Step />)).toThrow("Step must be inside a Stepper.");
});

test("a step that comes before others leaves what was typed in them", async () => {
    /** Steps with a field in the last one, and words that are no step. */
    const form = (billing: boolean) => (
        <Stepper>
            Order
            <StepModule key="cart" title="Cart" />
            {billing && <StepModule key="billing" title="Billing" />}
            <StepModule key="note" title="Note">
                <input aria-label="Note" />
            </StepModule>
        </Stepper>
    );
    const { host, redraw } = mount(form(false));
    const field = host.querySelector("input") as HTMLInputElement;
    await userEvent.fill(field, "Ring twice");

    redraw(form(true));

    expect(steps(host)).toHaveLength(3);
    expect(host.querySelector("input")).toBe(field);
    expect(field.value).toBe("Ring twice");
});
