/** The five Operations a caller sends to change a Page document. */

/** The Operation that puts a new Node under a parent. */
export type AddOperationType = {
    /** Always `"add"`. */
    readonly op: "add";
    /** The id of the Node that gets the new child. */
    readonly parent: string;
    /** The position among the parent's children, from 0 up to their number. */
    readonly index: number;
    /** The Component name of the new Node. */
    readonly type: string;
    /**
     * The Props of the new Node.
     * @defaultValue the defaults of the Component's schema, which also fill in
     * any Prop left out
     */
    readonly props?: Readonly<Record<string, unknown>>;
    /**
     * The id of the new Node: a letter, then letters and digits, at most 64
     * characters, not yet in the document.
     * @defaultValue the next id of the generator
     */
    readonly id?: string;
};

/** The Operation that sets or removes Props of one Node. */
export type UpdateOperationType = {
    /** Always `"update"`. */
    readonly op: "update";
    /** The id of the Node to change. */
    readonly id: string;
    /** A value sets a Prop. `null` removes an optional Prop, or a stored one the Component dropped. */
    readonly props: Readonly<Record<string, unknown>>;
};

/** The Operation that deletes a Node and its subtree. */
export type RemoveOperationType = {
    /** Always `"remove"`. */
    readonly op: "remove";
    /** The id of the Node to delete, which is not the root. */
    readonly id: string;
};

/**
 * The Operation that gives a Node another place, keeping its id and
 * subtree.
 */
export type MoveOperationType = {
    /** Always `"move"`. */
    readonly op: "move";
    /** The id of the Node to move, which is not the root. */
    readonly id: string;
    /**
     * The id of the new parent, which may be the current one and is not inside
     * the moved subtree.
     */
    readonly parent: string;
    /**
     * The position among the parent's children once the Node has left its old
     * place, from 0.
     */
    readonly index: number;
};

/** The Operation that sets or removes style keys of one Node. */
export type SetStyleOperationType = {
    /** Always `"setStyle"`. */
    readonly op: "setStyle";
    /** The id of the Node to style. */
    readonly id: string;
    /** A Token name sets a key. `null` removes the key, also one the Component dropped. */
    readonly styles: Readonly<Record<string, string | null>>;
};

/** One named change to a Page document. A Batch is a list of them. */
export type OperationType =
    | AddOperationType
    | UpdateOperationType
    | RemoveOperationType
    | MoveOperationType
    | SetStyleOperationType;
