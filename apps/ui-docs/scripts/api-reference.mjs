/**
 * Reads the Props of every Component out of its source: their types, their
 * defaults and what their comments say. The API tables of the website are drawn
 * from it, so they say what the code says.
 */

import { parseSync } from "@babel/core";

/** @typedef {import("@babel/core").types.Node} NodeType */
/** @typedef {import("@babel/core").types.TSType} TypeNodeType */
/** @typedef {{ name: string, needs: readonly string[], packages: Readonly<Record<string, string>>, typescript: readonly { path: string, text: string }[], libraryTypes?: string }} EntryType `libraryTypes` is the source of the types of `linen-ui` that its Props name. */

/**
 * One file, read: what it declares and what it imports.
 *
 * @typedef {object} ModuleType
 * @property {string} component The Component it belongs to.
 * @property {string} text Its source.
 * @property {Map<string, TypeNodeType>} types The type aliases, by name.
 * @property {Map<string, string>} comments What the comments of the type aliases say, by name.
 * @property {Map<string, any>} values The constants, by name.
 * @property {Map<string, { folder: string | undefined, name: string }>} imports The names it imports. `folder` is another Component, or nothing for its own and for the library.
 */

/**
 * @typedef {object} PropType
 * @property {string} key
 * @property {boolean} required
 * @property {string} description
 * @property {string} type
 * @property {string} [typeDescription] The values, or the type in full.
 * @property {string} [defaultValue]
 * @property {OwnType[]} [types] The types of the library that its type names.
 */

/**
 * A type of the library that has no page: its fields, or else what it stands for.
 *
 * @typedef {object} OwnType
 * @property {string} name
 * @property {string} description
 * @property {string} [text] The values, or the type in full, when it has no fields.
 * @property {FieldType[]} [fields]
 * @property {string[]} [others] The Components whose Props it also has.
 */

/** @typedef {{ key: string, required: boolean, description: string, type: string, defaultValue?: string }} FieldType */

/**
 * The Props of something else that a Component also takes.
 *
 * @typedef {object} GeneralType
 * @property {"element" | "component"} kind
 * @property {string} name The tag of the element, or the name of the Component. Nothing stands for any element.
 * @property {string[]} without The Props that are left out.
 */

/** @typedef {{ name: string, description: string, props: PropType[], general: GeneralType[] }} ApiType */

/** @typedef {{ node: any, module: ModuleType, others?: FoundType[] }} FoundType A Prop, and the file its type is read in. `others` are the same Prop in the other kinds of a union. */

/** The types of React that stand for the Props of an element. */
const nativeProps =
    /^(?:ComponentProps(?:WithRef|WithoutRef)?|\w*HTMLAttributes)$/;

/** The longest type that is written in the table itself. */
const longestType = 24;

/**
 * Describes every Component for the pages.
 *
 * @param {readonly EntryType[]} registry What an app gets from the command.
 * @returns {Record<string, { description: string, files: string[], packages: string[], needs: readonly string[], api: ApiType[] }>} By the name of the Component.
 */
export function describeComponents(registry) {
    /** @type {Map<string, ModuleType[]>} */
    const modules = new Map(
        registry.map((entry) => [
            entry.name,
            entry.typescript
                .filter((file) => file.path !== "index.ts")
                .map((file) => file.text)
                .concat(entry.libraryTypes ?? [])
                .map((text) => readModule(entry.name, text)),
        ]),
    );
    const sources = {
        modules,
        components: componentNames(registry),
        exported: new Set(registry.flatMap(exportedNames)),
    };

    return Object.fromEntries(
        registry.map((entry) => {
            const own = /** @type {ModuleType[]} */ (modules.get(entry.name));

            return [
                entry.name,
                {
                    description: descriptionOf(entry),
                    files: entry.typescript.map((file) => file.path),
                    packages: Object.keys(entry.packages),
                    needs: entry.needs,
                    api: own
                        .flatMap((module) => describeModule(module, sources))
                        .sort(rootFirst(entry.name)),
                },
            ];
        }),
    );
}

/**
 * Orders the Component a folder is named after first, and keeps the others as
 * they are written.
 *
 * @param {string} folder
 * @returns {(one: ApiType, other: ApiType) => number}
 */
function rootFirst(folder) {
    const root = folder.replaceAll("-", "");

    return (one, other) =>
        Number(other.name.toLowerCase() === root) -
        Number(one.name.toLowerCase() === root);
}

/**
 * The names of the Components a folder exports.
 *
 * @param {EntryType} entry
 * @returns {string[]}
 */
function exportedNames(entry) {
    return entry.typescript.flatMap((file) =>
        [...file.text.matchAll(/^export function ([A-Z]\w*)/gm)].map(
            (match) => /** @type {string} */ (match[1]),
        ),
    );
}

/**
 * The names of the Components a reader knows, which start with the name of their
 * folder. The Props of another one are read as those of what uses it.
 *
 * @param {readonly EntryType[]} registry
 * @returns {Set<string>}
 */
function componentNames(registry) {
    return new Set(
        registry.flatMap((entry) => {
            const start = entry.name.replaceAll("-", "");

            return exportedNames(entry).filter((name) =>
                name.toLowerCase().startsWith(start),
            );
        }),
    );
}

/**
 * The line a Definition describes its Component by.
 *
 * @param {EntryType} entry
 * @returns {string} The first one of the folder, or nothing.
 */
function descriptionOf(entry) {
    const main = `${entry.name}-definition.ts`;
    const files = [...entry.typescript].sort(
        (one, other) => Number(other.path === main) - Number(one.path === main),
    );
    for (const { text } of files) {
        const found =
            /\bdefineComponent\(\{[\s\S]*?\bdescription:\s*"((?:[^"\\]|\\.)*)"/.exec(
                text,
            );
        if (found !== null) return JSON.parse(`"${found[1]}"`);
    }

    return "";
}

/**
 * Reads what one file declares.
 *
 * @param {string} component
 * @param {string} text
 * @returns {ModuleType & { functions: any[] }}
 */
function readModule(component, text) {
    const file = /** @type {any} */ (
        parseSync(text, {
            babelrc: false,
            configFile: false,
            parserOpts: { plugins: ["typescript", "jsx"] },
        })
    );
    const contents = {
        component,
        text,
        types: new Map(),
        comments: new Map(),
        values: new Map(),
        imports: new Map(),
        /** @type {any[]} */
        functions: [],
    };

    for (const statement of file.program.body) {
        if (statement.type === "ImportDeclaration") {
            const other =
                /^@\/components\/ui\/([a-z0-9-]+)(?:\/[a-z0-9-]+)?$/.exec(
                    statement.source.value,
                );
            // The types of the library are read with the files that name them.
            if (
                other === null &&
                !/^(?:\.|linen-ui(?:\/react)?$)/.test(statement.source.value)
            )
                continue;
            for (const one of statement.specifiers) {
                contents.imports.set(one.local.name, {
                    folder: other?.[1],
                    name: one.imported?.name ?? one.local.name,
                });
            }
            continue;
        }

        const isExport = statement.type === "ExportNamedDeclaration";
        const declared = isExport ? statement.declaration : statement;
        if (declared?.type === "TSTypeAliasDeclaration") {
            contents.types.set(declared.id.name, declared.typeAnnotation);
            contents.comments.set(declared.id.name, commentOf(statement).text);
        } else if (declared?.type === "VariableDeclaration") {
            for (const one of declared.declarations) {
                contents.values.set(one.id.name, one.init);
            }
        } else if (isExport && declared?.type === "FunctionDeclaration") {
            contents.functions.push({
                node: declared,
                comment: commentOf(statement),
            });
        }
    }

    return contents;
}

/** @typedef {{ modules: Map<string, ModuleType[]>, components: Set<string>, exported: Set<string> }} SourcesType `exported` are all the Components, with those `components` leaves out. */

/**
 * Describes the Components a file exports.
 *
 * @param {any} module
 * @param {SourcesType} sources
 * @returns {ApiType[]}
 */
function describeModule(module, sources) {
    return module.functions
        .filter((/** @type {any} */ { node }) => /^[A-Z]/.test(node.id.name))
        .map((/** @type {any} */ { node, comment }) => {
            /** @type {Map<string, FoundType>} */
            const props = new Map();
            /** @type {GeneralType[]} */
            const general = [];
            const type = node.params[0]?.typeAnnotation?.typeAnnotation;
            if (type !== undefined) {
                collect(type, module, sources, {
                    props,
                    general,
                    isRoot: true,
                    owner: node.id.name,
                });
            }

            return {
                name: node.id.name,
                description: proseOf(comment.text),
                props: [...props].map(([key, found]) => ({
                    ...describeProp(key, found, sources),
                    ...describeTypes(found, sources),
                })),
                general: joinGeneral(general, props),
            };
        });
}

/**
 * Finds a declaration by its name, following an import to where it is made.
 *
 * @param {"types" | "values"} kind
 * @param {string} name
 * @param {ModuleType} module Where the name is used.
 * @param {SourcesType} sources
 * @returns {{ node: any, module: ModuleType } | undefined}
 */
function find(kind, name, module, sources) {
    const own = module[kind].get(name);
    if (own !== undefined) return { node: own, module };

    const imported = module.imports.get(name);
    if (imported === undefined) return undefined;

    const folder = imported.folder ?? module.component;
    for (const other of sources.modules.get(folder) ?? []) {
        const node = other[kind].get(imported.name);
        if (node !== undefined) return { node, module: other };
    }

    return undefined;
}

/**
 * Adds the Props a type holds to what was found.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @param {{ props: Map<string, FoundType>, general: GeneralType[], isRoot?: boolean, owner?: string }} found `isRoot` is the type of the Component itself, which is always read. `owner` is the name of the Component.
 * @returns {void}
 */
function collect(type, module, sources, found) {
    switch (type.type) {
        case "TSParenthesizedType":
            collect(type.typeAnnotation, module, sources, found);

            return;
        case "TSIntersectionType":
            for (const one of type.types) {
                collect(one, module, sources, { ...found, isRoot: false });
            }

            return;
        case "TSUnionType":
            collectUnion(type, module, sources, found);

            return;
        case "TSTypeLiteral":
            for (const member of type.members) {
                if (member.type !== "TSPropertySignature") continue;
                const key = member.key.name ?? member.key.value;
                found.props.set(key, { node: member, module });
            }

            return;
        case "TSTypeReference":
            collectReference(type, module, sources, found);

            return;
        default:
    }
}

/**
 * Adds the Props of every kind of a union. One that more than one kind has is
 * kept with its other types.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @param {{ props: Map<string, FoundType>, general: GeneralType[], owner?: string }} found
 * @returns {void}
 */
function collectUnion(type, module, sources, found) {
    /** @type {Map<string, FoundType>} */
    const props = new Map();
    for (const one of type.types) {
        /** @type {Map<string, FoundType>} */
        const kind = new Map();
        collect(one, module, sources, { ...found, props: kind });
        for (const [key, prop] of kind) {
            const known = props.get(key);
            if (known === undefined) props.set(key, prop);
            else {
                props.set(key, {
                    ...known,
                    others: [...(known.others ?? []), prop],
                });
            }
        }
    }
    for (const [key, prop] of props) found.props.set(key, prop);
}

/**
 * Adds the Props of a type that is named: one of React, a helper such as
 * `Omit`, the Props of another Component, or an alias.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @param {{ props: Map<string, FoundType>, general: GeneralType[], isRoot?: boolean, owner?: string }} found
 * @returns {void}
 */
function collectReference(type, module, sources, found) {
    const name = type.typeName.name;
    const [first, second] = type.typeArguments?.params ?? [];

    if (nativeProps.test(name)) {
        found.general.push({
            kind: "element",
            name: tagOf(name, first),
            without: [],
        });

        return;
    }
    if (name === "Omit" || name === "Pick") {
        /** @type {{ props: Map<string, FoundType>, general: GeneralType[] }} */
        const inner = { props: new Map(), general: [] };
        collect(first, module, sources, { ...inner, owner: found.owner });
        const keys = new Set(strings(second, module, sources) ?? []);
        for (const [key, prop] of inner.props) {
            if (keys.has(key) === (name === "Pick")) found.props.set(key, prop);
        }
        if (name === "Omit") {
            for (const one of inner.general) {
                const picked = pickedKeys(one);
                if (picked === undefined) {
                    found.general.push({
                        ...one,
                        without: [...new Set([...one.without, ...keys])],
                    });
                    continue;
                }
                const left = picked.filter((key) => !keys.has(key));
                if (left.length > 0) {
                    found.general.push({
                        ...one,
                        name: `${one.name.split(": ")[0]}: ${left.join(", ")}`,
                    });
                }
            }
        } else {
            // The Props that are taken from another Component, by name.
            const from = inner.general.find((one) => one.kind === "component");
            const taken = [...keys].filter((key) => !inner.props.has(key));
            if (from !== undefined && taken.length > 0) {
                found.general.push({
                    kind: "component",
                    name: `${from.name}: ${taken.join(", ")}`,
                    without: [],
                });
            }
        }

        return;
    }
    if (name === "Record") {
        for (const key of strings(first, module, sources) ?? []) {
            found.props.set(key, {
                node: { typeAnnotation: { typeAnnotation: second } },
                module,
            });
        }

        return;
    }
    if (["Partial", "Required", "Readonly", "NonNullable"].includes(name)) {
        collect(first, module, sources, found);

        return;
    }

    const component = name.replace(/PropsType$/, "");
    const isOther =
        component !== name &&
        component !== found.owner &&
        sources.components.has(component);
    if (isOther && !(found.isRoot === true && module.types.has(name))) {
        found.general.push({
            kind: "component",
            name: component,
            without: [],
        });

        return;
    }

    const alias = find("types", name, module, sources);
    if (alias !== undefined) {
        collect(alias.node, alias.module, sources, { ...found, isRoot: false });
    }
}

/**
 * The tag of the element that a type of React stands for.
 *
 * @param {string} name The type, such as `ComponentPropsWithRef`.
 * @param {any} [of] What it is given, such as `"div"`.
 * @returns {string} Nothing when it is any element.
 */
function tagOf(name, of) {
    if (of?.type === "TSLiteralType") return of.literal.value;
    // Only an icon of another package is read by its value, and it is an `svg`.
    if (of?.type === "TSTypeQuery") return "svg";

    return name === "AnchorHTMLAttributes" ? "a" : "";
}

/**
 * Describes one Prop for the table.
 *
 * @param {string} key
 * @param {FoundType} found
 * @param {SourcesType} sources
 * @returns {PropType}
 */
function describeProp(key, { node, module, others = [] }, sources) {
    const all = [{ node, module }, ...others];
    // The kinds that take it. In the others it is `never` or `undefined`.
    const taken = all.filter(
        (kind) =>
            !["TSNeverKeyword", "TSUndefinedKeyword"].includes(
                kind.node.typeAnnotation.typeAnnotation.type,
            ),
    );
    const kinds = taken.length === 0 ? all : taken;
    const comment = commentOf(kinds[0]?.node ?? node);

    return {
        key,
        required: all.every((kind) => kind.node.optional !== true),
        description: proseOf(comment.text, true),
        ...joinTypes(
            kinds.map((kind) =>
                describeType(
                    kind.node.typeAnnotation.typeAnnotation,
                    kind.module,
                    sources,
                ),
            ),
        ),
        ...(comment.defaultValue === undefined
            ? {}
            : { defaultValue: comment.defaultValue }),
    };
}

/**
 * Describes the types of the library that the type of a Prop names.
 *
 * @param {FoundType} found
 * @param {SourcesType} sources
 * @returns {{ types?: OwnType[] }} Nothing when it names none.
 */
function describeTypes({ node, module, others = [] }, sources) {
    /** @type {Set<string>} */
    const seen = new Set();
    const types = [{ node, module }, ...others].flatMap((kind) =>
        ownTypes(
            kind.node.typeAnnotation.typeAnnotation,
            kind.module,
            sources,
            seen,
        ),
    );

    return types.length === 0 ? {} : { types };
}

/**
 * Describes the types of the library that a type names, and those in their
 * fields. The Props of a Component have a table of their own and are left out,
 * and so is a type whose values stand in the table.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @param {Set<string>} seen The names that were described before.
 * @returns {OwnType[]}
 */
function ownTypes(type, module, sources, seen) {
    const plain = withoutUndefined(type);
    if (strings(plain, module, sources) !== undefined) return [];

    const pointed = pointedProp(plain, module, sources);
    if (pointed !== undefined) {
        return ownTypes(
            pointed.node.typeAnnotation.typeAnnotation,
            pointed.module,
            sources,
            seen,
        );
    }

    return typeNames(plain).flatMap((name) => {
        const alias = find("types", name, module, sources);
        if (
            alias === undefined ||
            seen.has(name) ||
            sources.exported.has(name.replace(/PropsType$/, ""))
        )
            return [];
        seen.add(name);

        /** @type {{ props: Map<string, FoundType>, general: GeneralType[] }} */
        const found = { props: new Map(), general: [] };
        // The kinds of a union are read as one when each is a list of fields.
        if (
            alias.node.type !== "TSUnionType" ||
            alias.node.types.every(
                (/** @type {any} */ one) => one.type === "TSTypeLiteral",
            )
        )
            collect(alias.node, alias.module, sources, found);
        const about = {
            name,
            description: proseOf(alias.module.comments.get(name) ?? "", true),
        };
        if (found.props.size === 0) {
            const { type: kind, typeDescription } = describeType(
                alias.node,
                alias.module,
                sources,
            );

            return [
                { ...about, text: typeDescription ?? kind },
                ...ownTypes(alias.node, alias.module, sources, seen),
            ];
        }

        const fields = [...found.props].map(([key, field]) => {
            const { type, typeDescription, ...rest } = describeProp(
                key,
                field,
                sources,
            );

            return { ...rest, type: typeDescription ?? type };
        });

        return [
            {
                ...about,
                fields,
                others: found.general
                    .filter((one) => one.kind === "component")
                    .map(
                        (one) => /** @type {string} */ (one.name.split(":")[0]),
                    ),
            },
            ...[...found.props.values()].flatMap((field) =>
                ownTypes(
                    field.node.typeAnnotation.typeAnnotation,
                    field.module,
                    sources,
                    seen,
                ),
            ),
        ];
    });
}

/**
 * The names in a type, in order.
 *
 * @param {any} node A part of the type.
 * @returns {string[]}
 */
function typeNames(node) {
    if (Array.isArray(node)) return node.flatMap(typeNames);
    if (node === null || typeof node !== "object") return [];

    return [
        ...(node.type === "TSTypeReference" ? [node.typeName.name] : []),
        ...Object.entries(node).flatMap(([key, value]) =>
            key.endsWith("Comments") || key === "loc" ? [] : typeNames(value),
        ),
    ];
}

/**
 * Makes one type of those a Prop has in the kinds of a union.
 *
 * @param {{ type: string, typeDescription?: string }[]} types At least one.
 * @returns {{ type: string, typeDescription?: string }}
 */
function joinTypes(types) {
    const texts = [
        ...new Set(types.map((one) => one.typeDescription ?? one.type)),
    ];
    if (texts.length === 1)
        return /** @type {{ type: string, typeDescription?: string }} */ (
            types[0]
        );
    if (texts.every((text) => /^(?:true|false|boolean)$/.test(text)))
        return { type: "boolean" };

    const kinds = [...new Set(types.map((one) => one.type))];
    const text = texts.join(" | ");

    return text.length <= longestType
        ? { type: text }
        : {
              type: kinds.length === 1 ? kinds.join() : "union",
              typeDescription: text,
          };
}

/**
 * Says what a value of a type is: its kind, and the values or the whole type
 * when they do not fit in the table.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {{ type: string, typeDescription?: string }}
 */
function describeType(type, module, sources) {
    const plain = withoutUndefined(type);
    const values = strings(plain, module, sources);
    if (values !== undefined) {
        return { type: "string", typeDescription: values.join(", ") };
    }

    const pointed = pointedProp(plain, module, sources);
    if (pointed !== undefined) {
        return describeType(
            pointed.node.typeAnnotation.typeAnnotation,
            pointed.module,
            sources,
        );
    }

    const text = module.text
        .slice(plain.start, plain.end)
        .replace(/\s*\/\*\*?[\s\S]*?\*\/\s*/g, " ")
        .replace(/\breadonly /g, "")
        .replace(/\s+/g, " ")
        .replace(/^\((.*)\)$/, "$1")
        .replace(/^\| /, "");
    const isFunction =
        plain.type === "TSFunctionType" ||
        (plain.type === "TSParenthesizedType" &&
            plain.typeAnnotation.type === "TSFunctionType");
    if (isFunction) return { type: "function", typeDescription: text };
    if (text.length <= longestType) return { type: text };
    if (plain.type === "TSTypeOperator" || text.endsWith("[]")) {
        return { type: "array", typeDescription: text };
    }

    return {
        type: plain.type === "TSUnionType" ? "union" : "object",
        typeDescription: text,
    };
}

/**
 * Finds the Prop a type such as `LinkPropsType["variant"]` points at.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {FoundType | undefined} Nothing when the type is of another kind.
 */
function pointedProp(type, module, sources) {
    if (type.type !== "TSIndexedAccessType") return undefined;

    const alias = find(
        "types",
        type.objectType.typeName?.name,
        module,
        sources,
    );
    if (alias === undefined) return undefined;

    /** @type {{ props: Map<string, FoundType>, general: GeneralType[] }} */
    const found = { props: new Map(), general: [] };
    collect(alias.node, alias.module, sources, { ...found, isRoot: true });

    return found.props.get(type.indexType.literal?.value);
}

/**
 * Takes `undefined` out of a union.
 *
 * @param {any} type
 * @returns {any} The one type that is left, or the union.
 */
function withoutUndefined(type) {
    if (type.type !== "TSUnionType") return type;

    const types = type.types.filter(
        (/** @type {any} */ one) => one.type !== "TSUndefinedKeyword",
    );
    if (types.length === type.types.length) return type;
    if (types.length === 1) return types[0];

    return {
        ...type,
        types,
        start: types[0].start,
        end: types[types.length - 1].end,
    };
}

/**
 * The words a type stands for: a union of literals, or the keys of a constant.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {string[] | undefined} Nothing when the type is of another kind.
 */
function strings(type, module, sources) {
    if (type === undefined) return undefined;
    if (type.type === "TSParenthesizedType")
        return strings(type.typeAnnotation, module, sources);
    if (type.type === "TSLiteralType") {
        return type.literal.type === "StringLiteral"
            ? [type.literal.value]
            : undefined;
    }
    if (type.type === "TSUnionType") {
        const all = type.types.map((/** @type {any} */ one) =>
            strings(one, module, sources),
        );

        return all.includes(undefined) ? undefined : all.flat();
    }
    if (type.type === "TSTypeOperator" && type.operator === "keyof") {
        const query = type.typeAnnotation;
        if (query.type !== "TSTypeQuery")
            return typeKeys(query, module, sources);

        return valueStrings(
            { type: "Identifier", name: query.exprName.name },
            module,
            sources,
        );
    }
    if (type.type === "TSIndexedAccessType") {
        // Such as `(typeof themes)[number]`, the items of a list.
        const list = type.objectType.typeAnnotation ?? type.objectType;
        if (
            type.indexType.type === "TSNumberKeyword" &&
            list.type === "TSTypeQuery"
        ) {
            return valueStrings(valueNode(list.exprName), module, sources);
        }

        const definition =
            type.objectType.typeArguments?.params[0]?.exprName?.name;
        const key = type.indexType.literal?.value;
        if (definition === undefined) {
            const pointed = pointedProp(type, module, sources);

            return (
                pointed &&
                strings(
                    withoutUndefined(
                        pointed.node.typeAnnotation.typeAnnotation,
                    ),
                    pointed.module,
                    sources,
                )
            );
        }
        if (key === undefined) return undefined;

        return valueStrings(
            {
                type: "MemberExpression",
                object: {
                    type: "MemberExpression",
                    object: {
                        type: "Identifier",
                        name: definition.replace(/Definition$/, "Props"),
                    },
                    property: { name: key },
                },
                property: { name: "values" },
            },
            module,
            sources,
        );
    }
    if (type.type !== "TSTypeReference") return undefined;
    if (type.typeName.name === "NonNullable")
        return strings(type.typeArguments.params[0], module, sources);
    if (["Exclude", "Extract"].includes(type.typeName.name)) {
        const [all, chosen] = type.typeArguments.params.map(
            (/** @type {any} */ one) => strings(one, module, sources),
        );

        return all?.filter(
            (/** @type {string} */ one) =>
                chosen?.includes(one) === (type.typeName.name === "Extract"),
        );
    }

    const alias = find("types", type.typeName.name, module, sources);

    return alias && strings(alias.node, alias.module, sources);
}

/**
 * The names of the Props a type holds, with those it picks from a Component.
 *
 * @param {any} type
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {string[]}
 */
function typeKeys(type, module, sources) {
    /** @type {{ props: Map<string, FoundType>, general: GeneralType[] }} */
    const found = { props: new Map(), general: [] };
    collect(type, module, sources, found);

    return [
        ...found.props.keys(),
        ...found.general.flatMap((one) => pickedKeys(one) ?? []),
    ];
}

/**
 * The Props that are picked from a Component.
 *
 * @param {GeneralType} general
 * @returns {string[] | undefined} Nothing when all of them are taken.
 */
function pickedKeys(general) {
    return general.name.split(": ")[1]?.split(", ");
}

/**
 * Makes one entry of those of the same Component, such as all of its Props but
 * one, and that one. A Prop that is described on its own is not named as left out.
 *
 * @param {GeneralType[]} general
 * @param {ReadonlyMap<string, FoundType>} props
 * @returns {GeneralType[]}
 */
function joinGeneral(general, props) {
    // The kinds of a union can each take the same one.
    const whole = general.filter(
        (one, index) =>
            pickedKeys(one) === undefined &&
            general.findIndex(
                (other) => JSON.stringify(other) === JSON.stringify(one),
            ) === index,
    );
    const picks = general.filter((one) => pickedKeys(one) !== undefined);
    /** @type {(pick: GeneralType) => string} */
    const nameOf = (pick) => /** @type {string} */ (pick.name.split(": ")[0]);

    return [
        ...whole.map((one) => {
            const picked = picks
                .filter((pick) => nameOf(pick) === one.name)
                .flatMap((pick) => pickedKeys(pick) ?? []);

            return {
                ...one,
                without: one.without.filter(
                    (key) => !picked.includes(key) && !props.has(key),
                ),
            };
        }),
        ...picks.filter(
            (pick) => !whole.some((one) => one.name === nameOf(pick)),
        ),
    ];
}

/**
 * Turns the name in a `typeof` into the value it names.
 *
 * @param {any} name Such as `themes` or `buttonProps.effects.values`.
 * @returns {any}
 */
function valueNode(name) {
    return name.type === "TSQualifiedName"
        ? {
              type: "MemberExpression",
              object: valueNode(name.left),
              property: name.right,
          }
        : name;
}

/**
 * The words in a constant: the items of a list, or the keys of an object.
 *
 * @param {any} node
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {string[] | undefined} Nothing when they cannot be read.
 */
function valueStrings(node, module, sources) {
    const value = valueOf(node, module, sources);
    if (value === undefined) return undefined;

    if (value.node.type === "CallExpression") {
        return valueStrings(value.node.arguments[0], value.module, sources);
    }
    const items =
        value.node.type === "ArrayExpression"
            ? value.node.elements
            : value.node.type === "ObjectExpression"
              ? value.node.properties
              : undefined;
    if (items === undefined) return undefined;

    const all = items.map((/** @type {any} */ item) => {
        if (item.type === "SpreadElement")
            return valueStrings(item.argument, value.module, sources);
        if (item.type === "StringLiteral") return [item.value];

        return item.key && [item.key.name ?? item.key.value];
    });

    return all.includes(undefined) ? undefined : all.flat();
}

/**
 * Follows a name or a member such as `buttonProps.variant` to what it holds.
 *
 * @param {any} node
 * @param {ModuleType} module
 * @param {SourcesType} sources
 * @returns {{ node: any, module: ModuleType } | undefined}
 */
function valueOf(node, module, sources) {
    if (node === undefined || node === null) return undefined;
    if (["TSAsExpression", "TSSatisfiesExpression"].includes(node.type))
        return valueOf(node.expression, module, sources);
    if (node.type === "Identifier") {
        const found = find("values", node.name, module, sources);

        return found && valueOf(found.node, found.module, sources);
    }
    if (node.type === "MemberExpression") {
        const object = valueOf(node.object, module, sources);
        const member = object?.node.properties?.find(
            (/** @type {any} */ one) =>
                (one.key?.name ?? one.key?.value) === node.property.name,
        );

        return (
            object && member && valueOf(member.value, object.module, sources)
        );
    }

    return { node, module };
}

/**
 * Reads the comment above a declaration.
 *
 * @param {any} node
 * @returns {{ text: string, defaultValue?: string }} The text up to its first tag.
 */
function commentOf(node) {
    const raw = node.leadingComments?.at(-1)?.value ?? "";
    const lines = raw
        .split("\n")
        .map((/** @type {string} */ line) => line.replace(/^\s*\*? ?/, ""));
    const comment = lines.join("\n");
    const [text = ""] = comment.split(/^@/m);
    const [, tag] = comment.split(/@defaultValue\s/);

    return {
        text: text.trim(),
        ...(tag === undefined ? {} : { defaultValue: plainDefault(tag) }),
    };
}

/**
 * Turns the text of a `@defaultValue` into the words of the table, without the
 * marks of code and the quotes of a text. An empty text keeps them, so it shows.
 *
 * @param {string} tag The comment from that text on.
 * @returns {string}
 */
function plainDefault(tag) {
    const [text = ""] = tag.split(/^@/m);

    return (
        text
            .replace(/\s+/g, " ")
            .trim()
            // A function can give a template, whose own marks stay.
            .replace(
                /`` (.*?) ``|`((?:[^`]|(?<==> )`[^`]*`)*)`/g,
                (_, wide, code) => (wide ?? code).replace(/^"(.+)"$/, "$1"),
            )
    );
}

/**
 * Turns the text of a comment into a line of the page. Code is put in quotes,
 * which the page draws as code.
 *
 * @param {string} text
 * @param {boolean} [isWhole] Whether to keep more than the first paragraph.
 * @returns {string}
 */
function proseOf(text, isWhole = false) {
    const prose = isWhole ? text : (text.split(/\n\s*\n/)[0] ?? "");

    return prose
        .replace(/\{@link (\w+)[^}]*\}/g, "`$1`")
        .replace(/`([^`]*)`/g, (_, code) => `"${code.replaceAll('"', "")}"`)
        .replace(/\s+/g, " ")
        .trim();
}
