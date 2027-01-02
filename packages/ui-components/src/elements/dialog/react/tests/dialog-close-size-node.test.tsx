import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { DialogClose } from "../dialog-parts.js";
import { Dialog } from "../dialog.js";

test("a DialogClose with only its X is a square, unless it has a size", () => {
    const draw = (close: ReactElement): string =>
        renderToString(<Dialog>{close}</Dialog>);

    expect(draw(<DialogClose />)).toContain("size-8");
    expect(draw(<DialogClose size="icon-lg" />)).toContain("size-12");
    expect(draw(<DialogClose>Done</DialogClose>)).not.toContain("size-8");
});
