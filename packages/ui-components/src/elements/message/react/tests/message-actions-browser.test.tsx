import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Message, MessageBody, MessageFooter } from "../message.js";
import { MessageAction, MessageCopy } from "../message-actions.js";

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
});

test("the row is on the side of its Message", () => {
    const { host, redraw } = mount(
        <Message align="end">
            <MessageBody>
                <MessageFooter>9:41</MessageFooter>
            </MessageBody>
        </Message>,
    );
    const row = (): string =>
        host.querySelector("[data-slot=message-footer]")?.className ?? "";
    expect(row()).toContain("justify-end");

    redraw(
        <Message>
            <MessageFooter>9:41</MessageFooter>
        </Message>,
    );
    expect(row()).not.toContain("justify-end");
});

test("a button has a name, and says whether it is on", () => {
    const onClick = vi.fn();
    const { host } = mount(
        <MessageAction label="Good answer" pressed onClick={onClick}>
            <i />
        </MessageAction>,
    );
    const button = host.querySelector("button") as HTMLElement;

    act(() => {
        button.click();
    });

    expect(button.getAttribute("aria-label")).toBe("Good answer");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(onClick).toHaveBeenCalledOnce();
});

test("a copy is said for two seconds after the last one", async () => {
    vi.useFakeTimers();
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue(undefined);
    const { host } = mount(<MessageCopy text="Hello" />);
    const button = host.querySelector("button") as HTMLElement;
    const said = (): string | null | undefined =>
        host.querySelector("[role=status]")?.textContent;
    /** Presses the button, or lets time go by. */
    const run = async (action: () => void): Promise<void> => {
        await act(async () => {
            action();
            await Promise.resolve();
        });
    };
    expect(button.getAttribute("aria-label")).toBe("Copy");
    expect(said()).toBe("");

    await run(() => {
        button.click();
    });
    expect(write).toHaveBeenCalledWith("Hello");
    expect(button.getAttribute("aria-label")).toBe("Copied");
    expect(said()).toBe("Copied");

    await run(() => vi.advanceTimersByTime(1500));
    await run(() => {
        button.click();
    });
    await run(() => vi.advanceTimersByTime(1500));
    expect(said()).toBe("Copied");
    await run(() => vi.advanceTimersByTime(500));
    expect(said()).toBe("");
});

test("a copy the browser does not allow leaves the button as it is, and the page reports it", async () => {
    const refused = new Error("Not allowed");
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(refused);
    const reported: unknown[] = [];
    const report = (event: ErrorEvent | PromiseRejectionEvent): void => {
        event.preventDefault();
        reported.push("reason" in event ? event.reason : event.error);
    };
    addEventListener("error", report);
    addEventListener("unhandledrejection", report);
    const { host } = mount(<MessageCopy text="Hello" />);
    const button = host.querySelector("button") as HTMLElement;
    act(() => {
        button.click();
    });

    await expect.poll(() => reported).toEqual([refused]);
    removeEventListener("error", report);
    removeEventListener("unhandledrejection", report);
    expect(button.getAttribute("aria-label")).toBe("Copy");
    expect(host.querySelector("[role=status]")?.textContent).toBe("");
});
