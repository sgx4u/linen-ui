import { act } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    Alert,
    AlertActions,
    AlertClose,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "../alert.js";

/** Gives the first element with this slot. */
function slot(host: HTMLElement, name: string): HTMLElement | null {
    return host.querySelector(`[data-slot=${name}]`);
}

test("draws its Parts, and a status for a screen reader", () => {
    const { host } = mount(
        <Alert>
            <AlertIcon />
            <AlertContent>
                <AlertTitle>Saved</AlertTitle>
                <AlertDescription>Every page uses it.</AlertDescription>
                <AlertActions>
                    <button type="button">Undo</button>
                </AlertActions>
            </AlertContent>
        </Alert>,
    );

    expect(slot(host, "alert")?.getAttribute("role")).toBe("status");
    expect(slot(host, "alert-description")?.textContent).toBe("Every page uses it.");
    expect(slot(host, "alert-actions")?.textContent).toBe("Undo");
    expect(slot(host, "alert-icon")?.querySelector("svg")).not.toBeNull();
});

test("a danger one is an alert, and your own icon is drawn", () => {
    const { host } = mount(
        <Alert status="danger">
            <AlertIcon>!</AlertIcon>
        </Alert>,
    );

    expect(slot(host, "alert")?.getAttribute("role")).toBe("alert");
    expect(slot(host, "alert-icon")?.textContent).toBe("!");
});

test("an icon left out by a condition is that of the status", () => {
    const { host } = mount(
        <Alert>
            <AlertIcon>{false}</AlertIcon>
        </Alert>,
    );

    expect(slot(host, "alert-icon")?.querySelector("svg")).not.toBeNull();
});

test("its Close takes it away, and runs your own onClick", async () => {
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    const { host } = mount(
        <Alert onOpenChange={onOpenChange}>
            <AlertClose onClick={onClick} />
        </Alert>,
    );

    await act(() => userEvent.click(slot(host, "alert-close") as HTMLElement));
    expect(slot(host, "alert")).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onClick).toHaveBeenCalledOnce();
});

test("a controlled one stays until the page takes it away", async () => {
    const onOpenChange = vi.fn();
    /** An Alert whose page decides. */
    const drawn = (open: boolean) => (
        <Alert open={open} onOpenChange={onOpenChange}>
            <AlertClose>Dismiss</AlertClose>
        </Alert>
    );
    const { host, redraw } = mount(drawn(true));

    await act(() => userEvent.click(slot(host, "alert-close") as HTMLElement));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(slot(host, "alert-close")?.textContent).toBe("Dismiss");
    redraw(drawn(false));
    expect(slot(host, "alert")).toBeNull();
});

test("a Part outside an Alert says where it belongs", () => {
    expect(() => mount(<AlertClose />)).toThrow("AlertClose must be inside an Alert.");
});

test("the name of its Close is your words, your label, or Close", () => {
    const { host } = mount(
        <Alert>
            <AlertClose />
            <AlertClose>Dismiss</AlertClose>
            <AlertClose label="Hide" />
            <AlertClose label="Take away">
                <svg aria-hidden="true" />
            </AlertClose>
            <AlertClose aria-label="Not now">Later</AlertClose>
            <AlertClose>{false}</AlertClose>
            <AlertClose label="" />
            <AlertClose label="Hide">Dismiss</AlertClose>
        </Alert>,
    );
    const [plain, words, label, icon, named, left, empty, both] = [
        ...host.querySelectorAll("button"),
    ];

    expect(plain).toHaveAccessibleName("Close");
    expect(words).toHaveAccessibleName("Dismiss");
    expect(label).toHaveAccessibleName("Hide");
    expect(label?.textContent).toBe("Hide");
    expect(icon).toHaveAccessibleName("Take away");
    expect(icon?.textContent).toBe("");
    expect(named).toHaveAccessibleName("Not now");
    expect(left).toHaveAccessibleName("Close");
    expect(left?.querySelector(".lucide-x")).not.toBeNull();
    expect(empty).toHaveAccessibleName("Close");
    expect(empty?.querySelector(".lucide-x")).not.toBeNull();
    expect(both).toHaveAccessibleName("Dismiss");
});

test("focus goes back to where it was when the Alert closes with it inside", async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const view = (open: boolean) => (
        <>
            <button type="button">Save</button>
            <Alert open={open} onFocus={onFocus} onBlur={onBlur}>
                <button type="button">Undo</button>
                <AlertClose />
            </Alert>
            <button type="button">Next</button>
        </>
    );
    const { host, redraw } = mount(view(true));
    const [save, undo, close, next] = host.querySelectorAll("button");
    save!.focus();
    undo!.focus();
    close!.focus();
    redraw(view(false));
    expect(document.activeElement).toBe(save);
    expect(onFocus).toHaveBeenCalledTimes(2);
    expect(onBlur).toHaveBeenCalled();

    // Focus that has left the Alert stays where it is.
    redraw(view(true));
    host.querySelector<HTMLElement>("[data-slot=alert-close]")!.focus();
    next!.focus();
    redraw(view(false));
    expect(document.activeElement).toBe(next);

    // A person who has pressed the page has left it too.
    redraw(view(true));
    host.querySelector<HTMLElement>("[data-slot=alert-close]")!.focus();
    act(() => {
        (document.activeElement as HTMLElement).blur();
    });
    redraw(view(false));
    expect(document.activeElement).toBe(document.body);
});

test("focus stays in the Alert when the app does not close it", async () => {
    const { host } = mount(
        <>
            <button type="button">Save</button>
            <Alert open>
                <AlertClose />
            </Alert>
        </>,
    );
    host.querySelector("button")!.focus();
    await userEvent.keyboard("{Tab}{Enter}");

    expect(document.activeElement).toBe(slot(host, "alert-close"));
});

test("its Close is as wide as its words, and a square for the cross", async () => {
    const { host } = mount(
        <Alert>
            <AlertClose />
            <AlertClose>Dismiss this message</AlertClose>
            <AlertClose label="Dismiss this message" />
        </Alert>,
    );
    await stylePage();
    const [cross, ...withWords] = host.querySelectorAll("button");

    expect([cross!.offsetWidth, cross!.offsetHeight]).toEqual([32, 32]);
    for (const button of withWords) {
        expect(button.scrollWidth).toBeLessThanOrEqual(button.offsetWidth);
        expect(button.offsetWidth).toBeGreaterThan(100);
    }
});

test("a name or a role that is undefined counts as one left out", () => {
    const { host } = mount(
        <Alert status="danger" role={undefined}>
            <AlertClose aria-label={undefined} />
        </Alert>,
    );

    expect(slot(host, "alert")?.getAttribute("role")).toBe("alert");
    expect(slot(host, "alert-close")).toHaveAccessibleName("Close");
});

test("an onOpenChange that moves focus itself wins over the return", async () => {
    const { host } = mount(
        <>
            <button type="button">Save</button>
            <Alert
                onOpenChange={() => {
                    host.querySelectorAll("button").item(2).focus();
                }}
            >
                <AlertClose />
            </Alert>
            <button type="button">Next</button>
        </>,
    );
    host.querySelector("button")!.focus();
    await userEvent.keyboard("{Tab}");
    await act(() => userEvent.keyboard("{Enter}"));

    expect(slot(host, "alert")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Next");
});
