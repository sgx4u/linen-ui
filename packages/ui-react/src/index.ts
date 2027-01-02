/**
 * Public entry of the React layer, built as `linen-ui/react`: the
 * shared runtime a Component is built on, and the renderer of a Page
 * document. No styled Component is exported here. A Component reaches
 * an app by Copy-in (`npx linen-ui add button`), as files the app
 * owns, and those files import this entry.
 *
 * `Part` draws one Part with its bindings, `Slot` merges props onto a child, and `isAnchorChild` tells a child
 * that is a link. `usePress` binds Press for a render, `layerStack` and
 * `listenOnPage` make one more layer of the page, `focusedElement` reads what
 * has focus, `lockScroll` holds the page still under a layer, `safeUrl` drops a
 * URL that can run script, and `textBefore` puts a text before children.
 * `useCopy` copies a text and tells for a moment that it did.
 * `usePopup` shows a small layer beside a control, `useHover` opens one while
 * the pointer rests on its control, `holdsVisibleFocus` tells whether keyboard
 * focus keeps it open, and `useValue` holds a value that the parent
 * may hold instead. `useFormValue` also takes it back when the form is reset, and `useFormReset` runs at that moment. `useOverflow` tells whether a box can scroll, and
 * `usePointerFocus` shows the focus outline for the keys only. `useSwipe` drags a layer away with a finger. `useEffects`
 * runs the effects an element names. `optionsOf` gives options that are only words a value,
 * `numberIn` reads the number in a text, and `wordsOr` puts words in place of
 * blank ones. `isDrawn` tells whether a node was
 * given for a Part, and `nameOf` reads the name that a control has. `fromServer` reads an element that a Server Component sent, and
 * `scrollInside` shows an item of a list without moving the page.
 * `renderPage` turns a Page document into the components an app passes it.
 * Importing this module does not touch the DOM.
 */
export { fromServer } from "./layer/from-server.js";
export { focusedElement, layerStack, listenOnPage } from "./layer/layers.js";
export { isDrawn } from "./layer/is-drawn.js";
export { nameOf } from "./layer/name-of.js";
export { numberIn } from "./layer/number-in.js";
export { optionsOf } from "./layer/options-of.js";
export { Part, isAnchorChild } from "./layer/part.js";
export type { PartPropsType } from "./layer/part.js";
export { safeUrl } from "./layer/safe-url.js";
export { lockScroll } from "./layer/scroll-lock.js";
export { scrollInside } from "./layer/scroll-inside.js";
export { Slot } from "./layer/slot.js";
export type { SlotPropsType } from "./layer/slot.js";
export { textBefore } from "./layer/text-before.js";
export { useCopy } from "./layer/use-copy.js";
export { useEffects } from "./layer/use-effects.js";
export type { EffectsByNameType, EffectType } from "./layer/use-effects.js";
export { useFormReset } from "./layer/use-form-reset.js";
export { useFormValue } from "./layer/use-form-value.js";
export { holdsVisibleFocus, useHover } from "./layer/use-hover.js";
export { useOverflow } from "./layer/use-overflow.js";
export type { OverflowType } from "./layer/use-overflow.js";
export { usePointerFocus } from "./layer/use-pointer-focus.js";
export { usePopup } from "./layer/use-popup.js";
export type { PopupInputType, PopupType } from "./layer/use-popup.js";
export { usePress } from "./layer/use-press.js";
export type { UsePressInputType } from "./layer/use-press.js";
export { useSwipe } from "./layer/use-swipe.js";
export type { SwipeDirectionType } from "./layer/use-swipe.js";
export { useValue } from "./layer/use-value.js";
export { wordsOr } from "./layer/words-or.js";
export { renderPage } from "./renderer/render-page.js";
export type {
    PageRegistryType,
    PageRenderType,
    PageViewType,
} from "./renderer/render-page.js";
