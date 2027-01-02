import { act, createElement, Fragment, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { renderPage } from "../../renderer/render-page.js";
import { useOverflow } from "../use-overflow.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** A box of 100 pixels that says whether it can scroll. */
function Box({ children }: { readonly children?: ReactNode }) {
    const { ref, overflows } = useOverflow();

    return createElement(
        "div",
        {
            ref,
            "data-overflows": overflows,
            style: {
                width: 100,
                height: 100,
                overflow: "auto",
                // A scrollbar that takes room would give the box another size.
                scrollbarWidth: "none",
            },
        },
        children,
    );
}

test("a box tells when what is in it no longer fits, and when it does again", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() => {
        root.render(createElement(Box));
    });
    const box = host.firstElementChild as HTMLElement;
    const child = document.createElement("div");
    const overflows = (): string | undefined => box.dataset["overflows"];
    expect(overflows()).toBe("false");

    child.style.height = "300px";
    box.append(child);
    await expect.poll(overflows).toBe("true");
    child.style.height = "50px";
    await expect.poll(overflows).toBe("false");
    child.style.width = "300px";
    await expect.poll(overflows).toBe("true");
    child.remove();
    await expect.poll(overflows).toBe("false");

    // Neither bare words nor those of a span have a size to watch.
    const words = document.createTextNode("Short");
    box.append(words);
    words.data = "Longer. ".repeat(200);
    await expect.poll(overflows).toBe("true");
    words.data = "Short";
    await expect.poll(overflows).toBe("false");
    const span = document.createElement("span");
    span.textContent = "Short";
    box.append(span);
    (span.firstChild as Text).data = "Longer. ".repeat(200);
    await expect.poll(overflows).toBe("true");

    act(() => {
        root.unmount();
    });
    host.remove();
});

test("a box of a Page document hears that a Node in it, at any depth, gets another size", async () => {
    const { element } = renderPage({
        document: {
            root: "box",
            nodes: {
                box: { id: "box", type: "Box", props: {}, children: ["group"] },
                group: {
                    id: "group",
                    type: "Group",
                    props: {},
                    children: ["picture"],
                },
                picture: {
                    id: "picture",
                    type: "Picture",
                    props: {},
                    children: [],
                },
            },
        },
        registry: {
            Box: (props) => createElement(Box, props),
            // Draws no element of its own around its children.
            Group: (props) =>
                createElement(Fragment, null, props["children"] as ReactNode),
            Picture: () => createElement("img", { alt: "" }),
        },
    });
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() => {
        root.render(element);
    });
    const box = host.querySelector("[data-overflows]") as HTMLElement;
    const picture = host.querySelector("img") as HTMLElement;
    const overflows = (): string | undefined => box.dataset["overflows"];
    // The box has measured itself when a frame has been drawn.
    await new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve));
    });
    expect(overflows()).toBe("false");

    // As an image does when it has loaded.
    picture.style.cssText = "display: block; height: 300px";
    await expect.poll(overflows).toBe("true");
    picture.style.height = "50px";
    await expect.poll(overflows).toBe("false");

    act(() => {
        root.unmount();
    });
    host.remove();
});
