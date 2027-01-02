import { expect, test } from "vitest";
import { classEntries } from "./class-table.js";
import { unknownClasses } from "../tailwind.js";

test("Tailwind CSS knows every class", async () => {
    const sources = new Map(
        classEntries.flatMap(({ source, classes }) =>
            classes.map((name) => [name, source] as const),
        ),
    );

    expect(await unknownClasses(["rounded-md", "rounded-huge"])).toEqual([
        "rounded-huge",
    ]);
    expect(
        (await unknownClasses([...sources.keys()])).map(
            (name) => `${sources.get(name)}: ${name}`,
        ),
    ).toEqual([]);
});
