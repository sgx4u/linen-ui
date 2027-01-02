import { act, useEffect, type ReactElement } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import { useCopy } from "../use-copy.js";

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

let copy: (text: string) => Promise<void>;

/** Says whether a text was just copied, and hands out the function. */
function Copier(): ReactElement {
    const [isCopied, run] = useCopy();
    useEffect(() => {
        copy = run;
    });

    return <output>{String(isCopied)}</output>;
}

test("a copy is told for two seconds, from the last one on", async () => {
    vi.useFakeTimers();
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    const { host } = mount(<Copier />);

    await act(() => copy("One"));
    act(() => vi.advanceTimersByTime(1500));
    await act(() => copy("Two"));
    act(() => vi.advanceTimersByTime(1500));
    expect(host.textContent).toBe("true");
    expect(write.mock.calls).toEqual([["One"], ["Two"]]);

    act(() => vi.advanceTimersByTime(500));
    expect(host.textContent).toBe("false");
});

test("a copy the browser does not allow rejects and tells nothing", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
        new Error("No"),
    );
    const { host } = mount(<Copier />);

    await expect(copy("One")).rejects.toThrow("No");
    expect(host.textContent).toBe("false");
});
