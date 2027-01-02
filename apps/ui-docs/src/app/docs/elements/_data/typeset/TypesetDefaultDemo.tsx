import type { JSX } from "react";
import Link from "next/link";

import { Typeset } from "@/components/ui/typeset";

export function TypesetDefaultDemo(): JSX.Element {
    return (
        <Typeset size="sm" className="w-full max-w-lg">
            <h2>Start a page with one element</h2>
            <p>
                Most pages need less than you think. Add a{" "}
                <Link href="/docs/elements/card">Card</Link>, put your words in
                it, and look at the page <em>before</em> you add the next thing.
            </p>
            <h3>A good order</h3>
            <ol>
                <li>Write the words first, with no style at all.</li>
                <li>
                    Give them a place: a <code>Stack</code> or a{" "}
                    <code>Grid</code>.
                </li>
                <li>Add color last, and only where it helps.</li>
            </ol>
            <blockquote>
                <p>
                    A page that works in black and white works in every theme.
                </p>
            </blockquote>
            <p>
                Then press <kbd>Tab</kbd> to walk through it with the keyboard.
            </p>
        </Typeset>
    );
}
