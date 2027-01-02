import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";

import type { SceneActionType } from "./frame";

type SceneModuleType = {
    default: ComponentType;
    /** What each `<Live name="...">` of the scene shows in its own window. */
    live?: Record<string, ComponentType>;
    /** What the script does with the mouse and the keys before the picture. */
    actions?: Array<SceneActionType>;
};

declare global {
    interface Window {
        /** Read by `scripts/previews.mjs`. */
        sceneActions?: Array<SceneActionType>;
    }
}

const scenes = (
    import.meta as unknown as {
        glob: (
            pattern: string,
        ) => Record<string, () => Promise<SceneModuleType>>;
    }
).glob("./scenes/*.tsx");

const query = new URLSearchParams(location.search);
const name = query.get("scene") ?? "";
const live = query.get("live");
const root = createRoot(document.querySelector("#root")!);

if (name === "") {
    // The list of the scenes, to open one by hand.
    document.body.style.overflow = "auto";
    root.render(
        <ul className="columns-4 p-6 text-sm">
            {Object.keys(scenes).map((path) => {
                const slug = path.slice("./scenes/".length, -".tsx".length);
                return (
                    <li key={slug}>
                        <a href={`?scene=${slug}`}>{slug}</a>{" "}
                        <a href={`?scene=${slug}&theme=dark`}>(dark)</a>
                    </li>
                );
            })}
        </ul>,
    );
} else {
    // By its address, so a scene that was added a moment ago is found too.
    const scene = (await import(
        /* @vite-ignore */ `/scenes/${name}.tsx`
    )) as SceneModuleType;
    const Shown = live === null ? scene.default : scene.live?.[live];
    if (Shown === undefined) throw new Error(`No live part "${live}".`);
    if (live === null) window.sceneActions = scene.actions ?? [];
    root.render(<Shown />);
}
