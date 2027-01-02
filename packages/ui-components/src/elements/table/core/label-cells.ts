/** The names above the cells of a Table whose rows are cards on a phone. */

/**
 * Gives each cell of the body and the footer the words of its header in
 * `data-label`, and keeps them right while the table changes.
 *
 * With several header rows, the lowest cell over a column names it. A cell over
 * several rows keeps its columns in each of them. A cell over several columns, or
 * one whose header has no words, gets an empty label. The function it returns ends
 * the watch and leaves the labels.
 *
 * @example
 * const stop = labelCells(table);
 * @see {@link tableListClassName} Shows the label.
 */
export function labelCells(table: HTMLTableElement): () => void {
    /** Writes the label of every cell. */
    const write = (): void => {
        const labels: string[] = [];
        let section: Element | null = null;
        /** How many more rows each column is taken for by a cell above. */
        let taken: number[] = [];

        // The rows of the header come first.
        for (const row of table.rows) {
            if (row.parentElement !== section) {
                section = row.parentElement;
                // No cell goes on into another section.
                taken = [];
            }
            let column = 0;
            for (const cell of row.cells) {
                while ((taken[column] ?? 0) > 0) column += 1;
                const end = column + cell.colSpan;
                if (section === table.tHead) {
                    for (let at = column; at < end; at += 1) {
                        labels[at] = cell.textContent.trim();
                    }
                } else {
                    cell.dataset["label"] =
                        (cell.colSpan === 1 && labels[column]) || "";
                }
                for (; column < end; column += 1) {
                    // A `rowSpan` of 0 goes on to the end of the section.
                    taken[column] = cell.rowSpan || Infinity;
                }
            }
            taken = taken.map((rows) => rows - 1);
        }
    };

    write();
    const observer = new MutationObserver(write);
    observer.observe(table, {
        childList: true,
        characterData: true,
        subtree: true,
    });

    return () => {
        observer.disconnect();
    };
}
