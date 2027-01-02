import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { act } from "react";
import { mount } from "@linen-ui/components/tests/mount";
import { useFormValue } from "../use-form-value.js";

/** A control of one number that a press makes one more. */
function Counter(props: {
    readonly value?: number | undefined;
    readonly onChange?: (value: number) => void;
    readonly onReset?: () => void;
}): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: props.value,
        defaultValue: 1,
        onChange: props.onChange,
        onReset: props.onReset,
    });

    return (
        <button
            ref={resets}
            type="button"
            onClick={() => {
                setValue(value + 1);
            }}
        >
            {value}
        </button>
    );
}

/** Presses the control, and resets its form. */
async function pressAndReset(host: Element): Promise<string[]> {
    const button = host.querySelector("button") as HTMLButtonElement;
    act(() => {
        button.click();
    });
    const pressed = button.textContent;
    await act(async () => {
        host.querySelector("form")?.reset();
        await new Promise((resolve) => {
            setTimeout(resolve, 5);
        });
    });

    return [pressed, button.textContent];
}

test("a reset gives its own value back, and tells the parent", async () => {
    const onChange = vi.fn();
    const { host } = mount(
        <form>
            <Counter onChange={onChange} />
        </form>,
    );
    expect(await pressAndReset(host)).toEqual(["2", "1"]);
    expect(onChange.mock.calls).toEqual([[2], [1]]);
});

test("a value of the parent stays, and only onReset runs", async () => {
    const onChange = vi.fn();
    const onReset = vi.fn();
    const { host } = mount(
        <form>
            <Counter value={5} onChange={onChange} onReset={onReset} />
        </form>,
    );
    expect(await pressAndReset(host)).toEqual(["5", "5"]);
    expect(onChange.mock.calls).toEqual([[6]]);
    expect(onReset).toHaveBeenCalledTimes(1);
});
