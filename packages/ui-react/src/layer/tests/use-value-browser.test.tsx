import { act, useLayoutEffect, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import { useValue } from "../use-value.js";

let ask: (next: number) => void = () => {};

/** Shows the value of `useValue`, and hands out its function. */
function Held(props: {
    readonly value?: number | undefined;
    readonly onChange?: (value: number) => void;
}): ReactElement {
    const [value, set] = useValue({
        value: props.value,
        defaultValue: 1,
        onChange: props.onChange,
    });
    useLayoutEffect(() => {
        ask = set;
    });

    return <output>{value}</output>;
}

const asked = (next: number): void => {
    act(() => {
        ask(next);
    });
};

test("without a value of the parent it keeps its own, and reports each new one once", () => {
    const onChange = vi.fn();
    const { host } = mount(<Held onChange={onChange} />);
    expect(host.textContent).toBe("1");

    asked(1);
    expect(onChange).not.toHaveBeenCalled();
    asked(2);
    expect(host.textContent).toBe("2");
    expect(onChange.mock.calls).toEqual([[2]]);
});

test("with a value of the parent, asking only calls onChange", () => {
    const onChange = vi.fn();
    const { host, redraw } = mount(<Held value={5} onChange={onChange} />);

    asked(5);
    asked(6);

    expect(onChange.mock.calls).toEqual([[6]]);
    expect(host.textContent).toBe("5");
    redraw(<Held value={7} />);
    expect(host.textContent).toBe("7");
    asked(8);
    expect(host.textContent).toBe("7");
});

test("what was asked of the parent is not kept for when it holds no value", () => {
    const { host, redraw } = mount(<Held value={5} />);

    asked(6);
    redraw(<Held />);

    expect(host.textContent).toBe("1");
});
