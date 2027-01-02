/**
 * Public entry for `linen-ui/behaviors`: the framework-free Behaviors. A
 * Behavior of a Part gives attributes, listeners and `stop()`. One that
 * watches an element or the page is a start function that returns a stop
 * function.
 * Importing this module does no work.
 */
export { createChangePipeline } from "./change-pipeline.js";
export type {
    ChangeCallbackType,
    ChangeCommitType,
    ChangePipelineOptionsType,
    ChangePipelineType,
    ChangeType,
    OriginType,
} from "./change-pipeline.js";
export { defineBehavior } from "./define-behavior.js";
export type {
    BehaviorType,
    ConnectedBindingsType,
    PartBindingsType,
} from "./define-behavior.js";
export { createLayerStack } from "./layer-stack.js";
export type { LayerStackType } from "./layer-stack.js";
export { dismiss, requestDismiss } from "./dismiss.js";
export type { DismissInputType, DismissRequestType } from "./dismiss.js";
export { focusFirst, focusStopByKey } from "./focus-first.js";
export { focusTrap } from "./focus-trap.js";
export type { FocusTrapInputType } from "./focus-trap.js";
export { keepsDrag } from "./keeps-drag.js";
export { createTypeahead, focusByKey, indexOfKey } from "./list-keys.js";
export type { ListKeyInputType } from "./list-keys.js";
export { coverElement, followAnchor, placeLayer } from "./place-layer.js";
export type {
    BoxSizeType,
    LayerAlignType,
    LayerPlaceType,
    LayerPositionType,
    LayerSideType,
} from "./place-layer.js";
export { watchPointerFocus } from "./pointer-focus.js";
export { press } from "./press.js";
export type { PressInputType } from "./press.js";
export { searchOptions } from "./search-options.js";
export { scrollOffsetOfIndex, visibleWindow } from "./visible-window.js";
export type { VisibleWindowType } from "./visible-window.js";
export { isRtl } from "./direction.js";
export { rethrowLater } from "./errors.js";
export {
    isComposingKey,
    isPreventedByPage,
    matchesKey,
    preventAsBehavior,
} from "./events.js";
export {
    flattenedParent,
    focusableSelector,
    isDrawn,
    isShadowRoot,
} from "./focusable.js";
