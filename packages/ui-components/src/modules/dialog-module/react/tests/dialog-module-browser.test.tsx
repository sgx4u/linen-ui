import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import { DialogModule } from "../dialog-module.js";

test("each <part>Props reaches its Part", () => {
    mount(
        <DialogModule
            title="Share"
            description="With anyone"
            defaultOpen
            triggerProps={{ id: "trigger" }}
            contentProps={{ id: "content" }}
            titleProps={{ className: "title" }}
            descriptionProps={{ className: "about" }}
        />,
    );

    expect(document.querySelector("#trigger")?.textContent).toBe("Open");
    expect(document.querySelector("dialog")?.id).toBe("content");
    expect(document.querySelector("h2.title")?.textContent).toBe("Share");
    expect(document.querySelector("p.about")?.textContent).toBe("With anyone");
});

test("the X is in the top corner, and the title leaves it room", async () => {
    const style = document.createElement("style");
    const compiler = await createCompiler();
    document.head.append(style);
    mount(
        <DialogModule title={"A long title ".repeat(9)} defaultOpen>
            <div style={{ height: "300vh" }} />
        </DialogModule>,
    );
    const layer = document.querySelector("dialog") as HTMLDialogElement;
    style.textContent = compiler.build(
        [layer, ...layer.querySelectorAll("*")].flatMap((element) => [
            ...element.classList,
        ]),
    );
    const box = layer.getBoundingClientRect();
    const title = document.querySelector("h2") as HTMLElement;
    const close = (
        document.querySelector("[aria-label=Close]") as HTMLElement
    ).getBoundingClientRect();
    const words = document.createRange();
    words.selectNodeContents(title);

    expect(close.top - box.top).toBeLessThan(30);
    expect(words.getBoundingClientRect().right).toBeLessThanOrEqual(close.left);
    style.remove();
});
