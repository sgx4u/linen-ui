import type { JSX } from "react";

import { Typeset } from "@/components/ui/typeset";

import { Panel, Plane, Scene } from "../frame";

export default function TypesetScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="dots">
            <Plane x={600} y={450} width={460} scale={1.8} rotate={-6}>
                <Panel className="px-9 py-8">
                    <Typeset>
                        <h2>Start a page with one element</h2>
                        <p>
                            Add a <a href="#card">Card</a>, put your words in
                            it, and look at the page <em>before</em> you add the
                            next thing.
                        </p>
                        <blockquote>
                            <p>
                                A page that works in black and white works in
                                every theme.
                            </p>
                        </blockquote>
                        <h3>A good order</h3>
                        <ol>
                            <li>Write the words first.</li>
                            <li>
                                Give them a place: a <code>Stack</code> or a{" "}
                                <code>Grid</code>.
                            </li>
                            <li>Add color last.</li>
                        </ol>
                        <p>
                            Then press <kbd>Tab</kbd> to walk through it.
                        </p>
                    </Typeset>
                </Panel>
            </Plane>
        </Scene>
    );
}
