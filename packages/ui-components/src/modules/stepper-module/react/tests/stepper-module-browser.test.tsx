import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { StepModule } from "../step-module.js";
import { StepperModule } from "../stepper-module.js";

test("a step outside a Stepper is an error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<StepModule title="Alone" />)).toThrow("Step must be inside a Stepper.");

    error.mockRestore();
});

test("items are the steps, before the children, with Props for their Parts", () => {
    const { host } = mount(
        <StepperModule
            defaultValue={1}
            items={[
                {
                    title: "Cart",
                    content: "Two chairs.",
                    contentProps: { id: "words" },
                    indicatorProps: { id: "marker" },
                },
                { title: "Address" },
            ]}
        >
            <StepModule title="Payment" />
        </StepperModule>,
    );

    expect(host.querySelectorAll("li")).toHaveLength(3);
    expect(host.querySelector("#words")?.textContent).toContain("Two chairs.");
    expect(host.querySelector("#marker")).not.toBeNull();
});

test("triggerProps reach the marker that is pressed", () => {
    const { host } = mount(
        <StepperModule
            interactive
            items={[{ title: "Cart", triggerProps: { id: "go" } }]}
        />,
    );

    expect(host.querySelector("#go")?.tagName).toBe("BUTTON");
});
