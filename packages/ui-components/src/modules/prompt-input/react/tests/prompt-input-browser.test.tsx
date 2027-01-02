import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
    type PromptInputPropsType,
} from "../prompt-input.js";
import { PromptInputModule } from "../prompt-input-module.js";

const parts = (
    <>
        <PromptInputFiles />
        <PromptInputText />
        <PromptInputActions>
            <PromptInputAttach />
            <PromptInputSend />
        </PromptInputActions>
    </>
);

function draw(props: PromptInputPropsType = {}): ReturnType<typeof mount> {
    return mount(<PromptInput {...props}>{parts}</PromptInput>);
}

const form = (): HTMLFormElement =>
    document.querySelector("form") as HTMLFormElement;
const text = (): HTMLTextAreaElement =>
    document.querySelector("textarea") as HTMLTextAreaElement;
const field = (): HTMLInputElement =>
    document.querySelector("input[type=file]") as HTMLInputElement;
const send = (): HTMLButtonElement =>
    document.querySelector("[data-slot=prompt-input-send]") as HTMLButtonElement;
const names = (): (string | null)[] =>
    [...document.querySelectorAll("[data-slot=attachment-title]")].map(
        (item) => item.textContent,
    );

const note = new File(["a"], "note.txt", { type: "text/plain" });
const picture = new File(["b"], "cat.png", { type: "image/png" });

function held(files: readonly File[], words?: string): DataTransfer {
    const data = new DataTransfer();
    for (const file of files) data.items.add(file);
    if (words !== undefined) data.setData("text/plain", words);

    return data;
}

/** Fires a drag or paste event, and gives whether ours stopped the browser. */
function fire(
    type: "dragenter" | "dragover" | "dragleave" | "drop" | "paste",
    data: DataTransfer,
): boolean {
    const init = { bubbles: true, cancelable: true };
    const event =
        type === "paste"
            ? new ClipboardEvent(type, { ...init, clipboardData: data })
            : new DragEvent(type, { ...init, dataTransfer: data });
    act(() => {
        text().dispatchEvent(event);
    });

    return event.defaultPrevented;
}

test("Enter sends and clears, Shift+Enter makes a new line", async () => {
    const onSend = vi.fn();
    draw({ onSend, defaultFiles: [note] });
    await act(() => userEvent.click(page.getByRole("textbox")));
    await act(() => userEvent.keyboard("one{Shift>}{Enter}{/Shift}two"));
    expect(onSend).not.toHaveBeenCalled();

    await act(() => userEvent.keyboard("{Enter}"));
    expect(onSend).toHaveBeenCalledWith({ text: "one\ntwo", files: [note] });
    expect(text().value).toBe("");
    expect(names()).toEqual([]);

    await act(() => userEvent.keyboard("{Enter}"));
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(send().disabled || send().ariaDisabled === "true").toBe(true);
});

test("a press of send gives focus back to the text", async () => {
    const onSend = vi.fn();
    draw({ onSend });
    await act(() => userEvent.fill(page.getByRole("textbox"), "hi"));
    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Send" })),
    );

    expect(onSend).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(text());
});

test("the text has the name of its Part, and a press on the row of Buttons goes to it", () => {
    draw();
    expect(text().dataset["slot"]).toBe("prompt-input-text");

    act(() => {
        document
            .querySelector<HTMLElement>("[data-slot=prompt-input-actions]")
            ?.click();
    });
    expect(document.activeElement).toBe(text());
});

// Safari ends a composition with the key code alone.
test.each([{ isComposing: true }, { keyCode: 229 }])(
    "Enter while an IME composes does nothing: %o",
    (state) => {
        const onSend = vi.fn();
        draw({ onSend, defaultValue: "に" });
        act(() => {
            text().dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    ...state,
                    bubbles: true,
                }),
            );
        });

        expect(onSend).not.toHaveBeenCalled();
    },
);

test("controlled words and files are left to the parent", async () => {
    const onSend = vi.fn();
    const onValueChange = vi.fn();
    const onFilesChange = vi.fn();
    draw({
        value: "kept",
        files: [note],
        onSend,
        onValueChange,
        onFilesChange,
    });
    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Send" })),
    );

    expect(onSend).toHaveBeenCalledOnce();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onFilesChange).not.toHaveBeenCalled();
});

test("a submit the caller prevents does not send", () => {
    const onSend = vi.fn();
    draw({
        defaultValue: "hi",
        onSend,
        onSubmit: (event) => {
            event.preventDefault();
        },
    });
    act(() => {
        form().requestSubmit();
    });

    expect(onSend).not.toHaveBeenCalled();
    expect(text().value).toBe("hi");
});

test("a reply on its way can be stopped, and nothing is sent", async () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    const { redraw } = mount(
        <PromptInput status="streaming" onSend={onSend}>
            {parts}
        </PromptInput>,
    );
    await act(() => userEvent.fill(page.getByRole("textbox"), "next"));
    await act(() => userEvent.keyboard("{Enter}"));
    expect(send().querySelector("[role=status]")?.textContent).toBe("Sending");

    redraw(
        <PromptInput status="streaming" onSend={onSend} onStop={onStop}>
            {parts}
        </PromptInput>,
    );
    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Stop" })),
    );

    expect(onStop).toHaveBeenCalledOnce();
    expect(onSend).not.toHaveBeenCalled();
    expect(text().value).toBe("next");
});

test("a press that stops a reply does not send the next message, and keeps the focus", async () => {
    const onSend = vi.fn();
    /** A PromptInput whose reply ends as it is stopped. */
    function Reply(): ReactElement {
        const [isBusy, setIsBusy] = useState(true);

        return (
            <PromptInput
                defaultValue="next"
                status={isBusy ? "streaming" : "ready"}
                onSend={onSend}
                onStop={() => {
                    setIsBusy(false);
                }}
            >
                {parts}
            </PromptInput>
        );
    }
    mount(<Reply />);
    await userEvent.click(page.getByRole("button", { name: "Stop" }));

    await expect
        .element(page.getByRole("button", { name: "Send" }))
        .toHaveFocus();
    expect(onSend).not.toHaveBeenCalled();
    expect(text().value).toBe("next");
});

test("the text is named Message, or by the element of its aria-labelledby", async () => {
    const { redraw } = mount(
        <PromptInput>
            <PromptInputText />
        </PromptInput>,
    );
    await expect.element(text()).toHaveAccessibleName("Message");

    redraw(
        <PromptInput>
            <span id="prompt-name">Prompt</span>
            <PromptInputText aria-labelledby="prompt-name" />
        </PromptInput>,
    );
    await expect.element(text()).toHaveAccessibleName("Prompt");
});

test("dropped and pasted files are checked and added", () => {
    const onReject = vi.fn();
    draw({ accept: "image/*", maxFiles: 1, maxFileSize: 10, onReject });

    fire("dragenter", held([picture]));
    expect(
        document.querySelector("[data-slot=input-group][data-over]"),
    ).not.toBeNull();
    expect(fire("dragover", held([picture]))).toBe(true);
    act(() => {
        const to = { bubbles: true, relatedTarget: text() };
        form().dispatchEvent(new DragEvent("dragleave", to));
    });
    expect(document.querySelector("[data-over]")).not.toBeNull();
    act(() => {
        form().dispatchEvent(new DragEvent("dragleave", { bubbles: true }));
    });
    expect(document.querySelector("[data-over]")).toBeNull();
    fire("dragenter", held([], "words"));
    expect(fire("dragover", held([], "words"))).toBe(false);
    expect(fire("drop", held([], "words"))).toBe(false);

    expect(fire("drop", held([note, picture]))).toBe(true);
    expect(names()).toEqual(["cat.png"]);
    expect(fire("paste", held([picture]))).toBe(true);
    expect(onReject.mock.calls).toEqual([
        [[{ file: expect.any(File), problem: "type" }]],
        [[{ file: expect.any(File), problem: "too-many" }]],
    ]);
});

test("pasted text stays text", () => {
    draw();

    expect(fire("paste", held([picture], "words"))).toBe(false);
    expect(fire("paste", held([], "words"))).toBe(false);
    expect(names()).toEqual([]);
});

test("files are removed by their button and by Backspace", async () => {
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    draw();
    await act(() => userEvent.upload(field(), [note, picture]));
    expect(names()).toEqual(["note.txt", "cat.png"]);
    expect(document.querySelector("img")?.src).toMatch(/^blob:/);

    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Remove note.txt" })),
    );
    expect(names()).toEqual(["cat.png"]);
    expect(document.activeElement).toBe(text());

    await act(() => userEvent.keyboard("{Backspace}"));
    expect(names()).toEqual([]);
    expect(revoke).toHaveBeenCalled();
    revoke.mockRestore();
});

test("a Backspace held down to clear the words leaves the files, which are sent alone", async () => {
    const onSend = vi.fn();
    draw({ onSend, defaultFiles: [note], status: "error" });
    await act(() => userEvent.click(text()));
    act(() => {
        text().dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Backspace",
                repeat: true,
                bubbles: true,
            }),
        );
    });
    expect(names()).toEqual(["note.txt"]);

    await act(() => userEvent.keyboard("{Enter}"));
    expect(onSend).toHaveBeenCalledWith({ text: "", files: [note] });
    expect(names()).toEqual([]);
});

test("attach opens the file window, and a disabled one takes nothing", async () => {
    const onClick = vi.fn();
    const onSend = vi.fn();
    const { redraw } = mount(
        <PromptInput>
            <PromptInputAttach onClick={onClick} />
            <PromptInputSend onClick={onClick}>Go</PromptInputSend>
        </PromptInput>,
    );
    const opened = vi.fn((event: Event) => {
        event.preventDefault();
    });
    field().addEventListener("click", opened);
    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Attach files" })),
    );
    expect(opened).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();

    redraw(
        <PromptInput disabled defaultValue="hi" onSend={onSend}>
            {parts}
        </PromptInput>,
    );
    expect(text().disabled).toBe(true);
    fire("dragenter", held([picture]));
    fire("drop", held([picture]));
    expect(document.querySelector("[data-over]")).toBeNull();
    expect(names()).toEqual([]);
});

test("a Part outside a PromptInput throws", () => {
    expect(() => mount(<PromptInputText />)).toThrow("PromptInputText must be inside a PromptInput.");
});

test("a file shows its kind and size, and a picture only itself", () => {
    const plain = new File(["abc"], "LICENSE");
    draw({ defaultFiles: [note, plain, picture] });

    const details = [
        ...document.querySelectorAll("[data-slot=attachment-description]"),
    ].map((one) => one.textContent);
    expect(details).toEqual(["TXT · 1 B", "3 B"]);
    expect(names()).toEqual(["note.txt", "LICENSE", "cat.png"]);
});

test("a picture keeps its address while words are typed", async () => {
    draw({ defaultFiles: [picture] });
    const image = document.querySelector("img") as HTMLImageElement;
    const { src } = image;
    await act(() => userEvent.type(text(), "Hi"));

    expect(src).toContain("blob:");
    expect(image.src).toBe(src);
});

test("one that the browser sends takes no files", () => {
    draw({ action: "/chat" });
    fire("dragenter", held([note]));
    expect(document.querySelector("[data-over]")).toBeNull();
    // Or the browser would open the file in place of the page.
    expect(fire("dragover", held([note]))).toBe(true);
    fire("drop", held([note]));

    expect(names()).toEqual([]);
});

test("a reset of the form takes back the words and files it holds itself", async () => {
    draw({ defaultValue: "Hello", defaultFiles: [note] });
    await userEvent.fill(text(), "Changed");
    await userEvent.click(page.getByRole("button", { name: /note\.txt/ }));
    expect(names()).toEqual([]);
    act(() => {
        form().reset();
    });

    await expect.poll(() => text().value).toBe("Hello");
    expect(names()).toEqual(["note.txt"]);
});

test("a reset leaves the words and files the app holds", () => {
    const onValueChange = vi.fn();
    const onFilesChange = vi.fn();
    draw({
        value: "Held",
        files: [note],
        onValueChange,
        onFilesChange,
    });
    act(() => {
        form().reset();
    });

    expect(text().value).toBe("Held");
    expect(names()).toEqual(["note.txt"]);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onFilesChange).not.toHaveBeenCalled();
});

test("the text has the height of its rows, and its own without them", async () => {
    const { redraw } = mount(
        <PromptInput>
            <PromptInputText rows={4} />
        </PromptInput>,
    );
    await stylePage();
    // Four lines of 20 pixels, and the space above and below them.
    expect(text().getBoundingClientRect().height).toBe(98);

    redraw(
        <PromptInput>
            <PromptInputText />
        </PromptInput>,
    );
    await stylePage();
    expect(text().getBoundingClientRect().height).toBe(48);
});

test("every word of a PromptInputModule can be given", () => {
    const { host, redraw } = mount(<PromptInputModule defaultFiles={[note]} />);
    const names = (): (string | null)[] =>
        [...host.querySelectorAll("button, ul")].map((item) =>
            item.getAttribute("aria-label"),
        );
    expect(names()).toEqual([
        "Attached files",
        "Remove note.txt",
        "Attach files",
        "Send",
    ]);

    const labels = {
        files: "Fichiers",
        remove: "Retirer",
        attach: "Joindre",
        send: "Envoyer",
        stop: "Arrêter",
        sending: "Envoi",
    };
    redraw(<PromptInputModule defaultFiles={[note]} labels={labels} />);
    expect(names()).toEqual([
        "Fichiers",
        "Retirer note.txt",
        "Joindre",
        "Envoyer",
    ]);
    redraw(<PromptInputModule status="streaming" labels={labels} />);
    expect(send().querySelector("[role=status]")?.textContent).toBe("Envoi");
    redraw(
        <PromptInputModule
            status="streaming"
            labels={labels}
            onStop={() => undefined}
        />,
    );
    expect(send().getAttribute("aria-label")).toBe("Arrêter");
});

test("an action that is a function gets the words after onSend, and React resets the form", async () => {
    const calls: string[] = [];
    mount(
        <PromptInput
            action={(data) => {
                calls.push(`action ${String(data.get("words"))}`);
            }}
            onSend={({ text: words }) => {
                calls.push(`onSend ${words}`);
            }}
        >
            <PromptInputText name="words" />
        </PromptInput>,
    );
    await act(() => userEvent.fill(page.getByRole("textbox"), "hi"));
    await act(() => userEvent.keyboard("{Enter}"));

    await expect.poll(() => text().value).toBe("");
    expect(calls).toEqual(["onSend hi", "action hi"]);
});

test("the words stay after the browser sent them to an address", async () => {
    const sent: (FormDataEntryValue | null)[] = [];
    mount(
        <div
            onSubmit={(event) => {
                if (event.defaultPrevented) return;
                event.preventDefault();
                sent.push(
                    new FormData(event.target as HTMLFormElement).get("message"),
                );
            }}
        >
            <PromptInputModule action="/chat" />
        </div>,
    );
    await act(() => userEvent.fill(page.getByRole("textbox"), "hi"));
    await act(() => userEvent.keyboard("{Enter}"));

    expect(sent).toEqual(["hi"]);
    expect(text().value).toBe("hi");
});

test("in a page read right to left the name of a file starts with its dot", () => {
    const { host } = mount(
        <PromptInput dir="rtl" defaultFiles={[new File(["a"], ".gitignore")]}>
            {parts}
        </PromptInput>,
    );

    expect(readsFromLeft(host, ".gitignore")).toBe(true);
});

test("the buttons are named by the words they show, and by their own name with an icon", () => {
    const names = (status: "ready" | "streaming", onStop?: () => void) => {
        const { host } = mount(
            <PromptInput status={status} onStop={onStop}>
                <PromptInputAttach>Files</PromptInputAttach>
                <PromptInputAttach>
                    <svg aria-hidden="true" />
                </PromptInputAttach>
                <PromptInputAttach label="Add" />
                <PromptInputSend>Go</PromptInputSend>
                <PromptInputSend>
                    <svg aria-hidden="true" />
                </PromptInputSend>
                <PromptInputSend label="Ask" />
                <PromptInputSend aria-label="Go now">Go</PromptInputSend>
            </PromptInput>,
        );

        return [...host.querySelectorAll("button")].map((button) => [
            button.getAttribute("aria-label"),
            button.textContent,
        ]);
    };

    expect(names("ready")).toEqual([
        [null, "Files"],
        ["Attach files", ""],
        [null, "Add"],
        [null, "Go"],
        ["Send", ""],
        [null, "Ask"],
        ["Go now", "Go"],
    ]);
    expect(
        names("streaming", () => undefined)
            .slice(3)
            .map(([name]) => name),
    ).toEqual(["Stop", "Stop", "Stop", "Stop"]);
});
