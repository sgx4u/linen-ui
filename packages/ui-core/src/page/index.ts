/**
 * Public entry for `linen-ui/page`: the Page document and its Catalog,
 * Batches of the five Operations, and undo and redo.
 * Importing this module does no work.
 */
export { PageError, createPageDocument } from "./page-document.js";
export type {
    CreatePageInputType,
    PageDocumentType,
    PageNodeType,
} from "./page-document.js";
export { pageDocumentProblem } from "./check-document.js";
export { pageCatalog, pageComponent } from "./page-catalog.js";
export type {
    PageCatalogOptionsType,
    PageCatalogType,
    PageComponentType,
} from "./page-catalog.js";
export { applyBatch } from "./batch.js";
export type {
    ApplyBatchInputType,
    AppliedBatchType,
    BatchOutcomeType,
    RejectedBatchType,
} from "./batch.js";
export { createPageHistory, redoBatch, undoBatch } from "./history.js";
export type {
    HistoryEntryType,
    HistoryOutcomeType,
    PageHistoryType,
} from "./history.js";
export type {
    AddOperationType,
    MoveOperationType,
    OperationType,
    RemoveOperationType,
    SetStyleOperationType,
    UpdateOperationType,
} from "./operations.js";
