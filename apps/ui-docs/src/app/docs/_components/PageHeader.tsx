import type { JSX, ReactNode } from "react";

import { PageActions } from "./PageActions";
import type { TextPageType } from "./PageMenu";

/**
 * Renders the top of a page: its title and what it is about, with the actions
 * beside them, or under them on a small screen.
 */
export function PageHeader({
    page,
    children,
}: {
    /** The page as text, when it also is a Markdown file. */
    page?: TextPageType;
    /** The title and the introduction. */
    children: ReactNode;
}): JSX.Element {
    return (
        <div className="flex flex-col gap-6 tablet:flex-row tablet:items-start tablet:justify-between">
            <div className="min-w-0">{children}</div>
            <PageActions page={page} />
        </div>
    );
}
