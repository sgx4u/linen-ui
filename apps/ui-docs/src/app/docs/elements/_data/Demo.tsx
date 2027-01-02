"use client";

import { type ComponentType, type JSX, use } from "react";

type DemoModuleType = Record<string, ComponentType>;

/** The demos that are loaded, by the path of their file. */
const loaded = new Map<string, Promise<DemoModuleType>>();

/** Loads the file of one demo, once. */
function loadDemo(path: string): Promise<DemoModuleType> {
    const known = loaded.get(path);
    if (known !== undefined) return known;

    const [element, name] = path.split("/");
    const demo = import(`./${element}/${name}.tsx`) as Promise<DemoModuleType>;
    loaded.set(path, demo);

    return demo;
}

/**
 * Renders one demo. Its code is a file of its own, so a page loads the demos it
 * shows and not those of every element.
 */
export function Demo({
    element,
    file,
}: {
    /** The folder of the demo, which is the end of the address of its element. */
    element: string;
    /** The name of its file, such as "ButtonDefaultDemo.tsx". */
    file: string;
}): JSX.Element {
    const name = file.replace(/\.tsx$/, "");
    const Component = use(loadDemo(`${element}/${name}`))[name];
    if (Component === undefined)
        throw new Error(`"${file}" does not export "${name}".`);

    return <Component />;
}
