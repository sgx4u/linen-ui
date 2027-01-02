/**
 * One accessibility pattern. A new element adds a folder under
 * `elements/`, one entry in `element-patterns.ts` and in `part-rules.ts`, and its
 * conformance suite in `conformance-of.ts`.
 */

import type { PartType } from "../../definition.type.js";

/** What a Page document needs to know of a pattern. */
export type ElementPatternType = {
    /**
     * The Prop that holds a Node's accessible name. A Definition of
     * the pattern must have it as a required text Prop. Left out when
     * the pattern has no fixed one: a Definition may then state its own.
     */
    readonly nameProp?: string;
    /** True when a user can operate a Node of this pattern. */
    readonly interactive: boolean;
    /** True when a Node of this pattern cannot hold an interactive Node. */
    readonly rejectsInteractiveChildren: boolean;
};

/** What a Definition of a pattern needs among its Parts. */
export type PartRuleType = {
    /** The error text for a Definition with no Part that `matches` accepts. */
    readonly message: string;
    /** Whether a Part can be the one the pattern is built on. */
    matches(part: PartType): boolean;
};
