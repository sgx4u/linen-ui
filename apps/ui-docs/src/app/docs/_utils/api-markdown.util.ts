import type { ApiTableType } from "../_types/docs-data.type";

import { GENERAL_KEY, NO_DEFAULT } from "./element-source.util";

type LineOptionsType = {
    key: string;
    isRequired: boolean;
    type: string;
    defaultValue: string | undefined;
    description: string;
};

/** Writes code in a line. Code with a backtick in it stands between two. */
function toCode(code: string): string {
    return code.includes("`") ? `\`\` ${code} \`\`` : `\`${code}\``;
}

/** Writes a Prop, or a field of a type, as one line of a list. */
function toLine({
    key,
    isRequired,
    type,
    defaultValue = NO_DEFAULT,
    description,
}: LineOptionsType): string {
    const required = isRequired ? " (required)" : "";
    const ending =
        defaultValue === NO_DEFAULT ? "" : `, default ${toCode(defaultValue)}`;

    return `- \`${key}\`${required}: \`${type}\`${ending}. ${description}`.trimEnd();
}

/**
 * Writes the API tables of a page as Markdown, one text for each. The fields of
 * a type stand below the first table that names it, and not again in the others.
 */
export function toApiMarkdown(tables: Array<ApiTableType>): Array<string> {
    const listed = new Set<string>();

    return tables.map((table) => {
        const rows = table.rows.map((row) => {
            const type = row.typeDescription ?? row.type;
            if (row.key === GENERAL_KEY) return `- ${type}`;

            const values = (row.types ?? [])
                .filter(({ text }) => text !== undefined)
                .map((one) => ` \`${one.name}\` is \`${one.text}\`.`)
                .join("");

            return toLine({
                ...row,
                type,
                description: `${row.keyDescription}${values}`,
            });
        });
        const types = table.rows
            .flatMap((row) => row.types ?? [])
            .flatMap(({ name, description, fields, others = [] }) => {
                if (fields === undefined || listed.has(name)) return [];
                listed.add(name);

                const also =
                    others.length === 0
                        ? ""
                        : `, with the props of ${others.map((other) => `\`${other}\``).join(", ")} too`;

                return [
                    `\`${name}\`${also}: ${description}`.trimEnd(),
                    fields
                        .map((field) =>
                            toLine({
                                ...field,
                                isRequired: field.required,
                                defaultValue: field.defaultValue,
                            }),
                        )
                        .join("\n"),
                ];
            });

        return [
            `### ${table.name}`,
            table.description,
            rows.join("\n"),
            ...types,
        ].join("\n\n");
    });
}
