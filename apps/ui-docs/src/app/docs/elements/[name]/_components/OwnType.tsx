import type { JSX } from "react";

import type { LinkedOwnTypeType } from "@/app/docs/_utils/find-links.util";

import { LinkedText } from "./LinkedText";

/** Renders a type of the library: what it is, and its fields. */
export function OwnType({ type }: { type: LinkedOwnTypeType }): JSX.Element {
    return (
        <div className="not-first:mbs-3 not-first:border-t not-first:pbs-3">
            <p className="font-semibold">{type.name}</p>
            <p className="text-muted-foreground">
                <LinkedText text={type.description} />
            </p>
            {type.text !== undefined && (
                <p>
                    <LinkedText text={type.text} />
                </p>
            )}
            {type.fields.length > 0 && (
                <dl className="mbs-3 space-y-2">
                    {type.fields.map((field) => (
                        <div key={field.key}>
                            <dt>
                                <span className="font-medium">{field.key}</span>
                                {field.required && (
                                    <span className="text-danger-dark"> *</span>
                                )}
                                {": "}
                                <LinkedText text={field.type} />
                            </dt>
                            <dd className="text-muted-foreground">
                                <LinkedText text={field.description} />
                                {field.defaultValue !== undefined && (
                                    <> Default: {field.defaultValue}.</>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            {type.others.map((other, index) => (
                <p key={index} className="mbs-3 text-muted-foreground">
                    <LinkedText text={other} />
                </p>
            ))}
        </div>
    );
}
