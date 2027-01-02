import type { JSX } from "react";

import { getExampleId } from "@/app/docs/_utils/to-id.util";

import { ExampleFrame, type ExampleFramePropsType } from "./ExampleFrame";

/**
 * Renders one example of a page, under an id from its title. The id is made on the
 * server, so the browser does not load what makes it.
 */
export function Example(props: Omit<ExampleFramePropsType, "id">): JSX.Element {
    return <ExampleFrame {...props} id={getExampleId(props.title)} />;
}
