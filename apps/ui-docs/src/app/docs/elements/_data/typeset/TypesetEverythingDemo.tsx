import type { JSX } from "react";
import Link from "next/link";

import { Typeset } from "@/components/ui/typeset";
import { URLS } from "@/constants/url.constant";

export function TypesetEverythingDemo(): JSX.Element {
    return (
        <Typeset size="sm" className="w-full max-w-lg">
            <h1>A place to rest</h1>
            <p>
                We needed a picture for the <strong>Image</strong> page, and{" "}
                <mark>this one stayed</mark>.
            </p>
            <figure>
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/45.webp`}
                    alt="A wooden pier that leads to a quiet lake"
                    className="aspect-video w-full object-cover"
                />
                <figcaption>The pier, early in the morning.</figcaption>
            </figure>
            <h2>What is on the page</h2>
            <ul>
                <li>
                    A picture
                    <ul>
                        <li>with words for a screen reader</li>
                        <li>and a line under it</li>
                    </ul>
                </li>
                <li>A table that scrolls by itself</li>
            </ul>
            <h2>Which element to choose</h2>
            <table>
                <thead>
                    <tr>
                        <th>You have</th>
                        <th>Use</th>
                        <th>Why</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>One picture</td>
                        <td>
                            <Link href="/docs/elements/image">Image</Link>
                        </td>
                        <td>It shows something while it loads</td>
                    </tr>
                    <tr>
                        <td>Many pictures</td>
                        <td>
                            <Link href="/docs/elements/gallery">Gallery</Link>
                        </td>
                        <td>It opens each one in full</td>
                    </tr>
                </tbody>
            </table>
            <h2>Add it</h2>
            <pre>
                <code>npx linen-ui add image gallery</code>
            </pre>
            <h3>Before you publish</h3>
            <ul>
                <li>
                    <input
                        id="typeset-task-picture"
                        type="checkbox"
                        defaultChecked
                        disabled
                    />
                    <label htmlFor="typeset-task-picture">
                        The picture has a description
                    </label>
                </li>
                <li>
                    <input id="typeset-task-phone" type="checkbox" disabled />
                    <label htmlFor="typeset-task-phone">
                        The page works on a phone
                    </label>
                </li>
            </ul>
            <hr />
            <details>
                <summary>What about a video?</summary>
                <p>It takes the same round corners as a picture.</p>
            </details>
        </Typeset>
    );
}
