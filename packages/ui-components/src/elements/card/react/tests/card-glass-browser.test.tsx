import { expect, onTestFinished, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Card } from "../card.js";

/** The layer of glass of the Card on the page. */
function glassOf(): HTMLElement | null {
    return document.querySelector<HTMLElement>("[data-slot=card-glass]");
}

test("a liquid Card bends what is behind it, with a lens of its size", async () => {
    mount(
        <>
            {/* The page of a test has no CSS of the classes. */}
            <style>
                {`[data-slot=card] { position: relative }
                [data-slot=card-glass] { position: absolute; inset: 0 }`}
            </style>
            <Card variant="liquid" style={{ width: 200, height: 100 }}>
                Install
            </Card>
        </>,
    );
    const image = (): Element | null | undefined =>
        glassOf()?.querySelector("feImage");
    await vi.waitFor(() => {
        expect(image()).toBeInstanceOf(Element);
    });

    const glass = glassOf() as HTMLElement;
    const filter = glass.querySelector("filter");
    expect(glass.style.backdropFilter).toContain(`#${filter?.id}`);
    expect(glass.getAttribute("aria-hidden")).toBe("true");
    expect(image()?.getAttribute("width")).toBe(String(glass.offsetWidth));

    const width = image()?.getAttribute("width");
    (glass.parentElement as HTMLElement).style.width = "300px";
    await vi.waitFor(() => {
        expect(image()?.getAttribute("width")).not.toBe(width);
    });
    expect(image()?.getAttribute("width")).toBe(String(glass.offsetWidth));
});

test("a browser that cannot bend keeps the blur of the classes", async () => {
    const agent = vi
        .spyOn(navigator, "userAgent", "get")
        .mockReturnValue("Mozilla/5.0 Version/19.0 Safari/605.1.15");
    onTestFinished(() => {
        agent.mockRestore();
    });
    mount(<Card variant="liquid">Install</Card>);
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(glassOf()?.style.backdropFilter).toBe("");
    expect(glassOf()?.className).toContain("backdrop-blur-xs");
});

test("no other Card has a layer of glass", () => {
    mount(<Card variant="glass">Install</Card>);

    expect(glassOf()).toBeNull();
});
