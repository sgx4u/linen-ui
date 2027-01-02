/**
 * The module of the Pagination: its Parts, arranged as a row of page numbers. A
 * Pagination Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPages,
    PaginationPrevious,
    Pagination,
    type PaginationContentPropsType,
    type PaginationPagesPropsType,
    type PaginationPropsType,
    type PaginationStepPropsType,
} from "../../../elements/pagination/react/pagination.js";

/**
 * The Props of a `PaginationModule`: those of `Pagination`, and what its Parts
 * show.
 */
export type PaginationModulePropsType = Omit<PaginationPropsType, "children"> &
    PaginationPagesPropsType & {
        /** More Props for the list of the row. */
        readonly contentProps?:
            Omit<PaginationContentPropsType, "children"> | undefined;
        /** More Props for the button to the page before. */
        readonly previousProps?: PaginationStepPropsType | undefined;
        /** More Props for the button to the page after. */
        readonly nextProps?: PaginationStepPropsType | undefined;
    };

/**
 * Renders the page numbers of a long list, with a button to the page before and
 * the one after.
 *
 * It always shows the first and the last page, and dots for the pages left out.
 * It is a `nav`, and the current page has `aria-current`.
 *
 * @example
 * <PaginationModule count={20} page={page} onPageChange={setPage} />
 * @see {@link Pagination} Composes the Parts by hand.
 * @see PaginationJump, an input that goes to any page.
 */
export function PaginationModule({
    siblings,
    pageLabel,
    gapLabel,
    contentProps,
    previousProps,
    nextProps,
    ...root
}: PaginationModulePropsType): ReactElement {
    return (
        <Pagination {...root}>
            <PaginationContent {...contentProps}>
                <PaginationItem>
                    <PaginationPrevious {...previousProps} />
                </PaginationItem>
                <PaginationPages
                    siblings={siblings}
                    pageLabel={pageLabel}
                    gapLabel={gapLabel}
                />
                <PaginationItem>
                    <PaginationNext {...nextProps} />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
