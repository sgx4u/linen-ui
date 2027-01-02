import type { JSX } from "react";

import type { ApiTableType } from "@/app/docs/_types/docs-data.type";

import { getApiId } from "@/app/docs/_utils/element-source.util";
import { linkApiTable } from "@/app/docs/_utils/find-links.util";

import { SiteText } from "@/app/_components/site/SiteText";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { CellInfo } from "./CellInfo";
import { FramedTable } from "@/app/docs/_components/FramedTable";
import { LinkedText } from "./LinkedText";
import { OwnType } from "./OwnType";
import { SectionLink } from "./SectionLink";

/** Gives the height a table has until it is drawn: its titles and its rows. */
function getTableHeight(rowCount: number): string {
    return `auto ${rowCount === 0 ? 48 : 106 + rowCount * 41}px`;
}

/** Renders the Props of one Component. */
export function ApiTable({ table }: { table: ApiTableType }): JSX.Element {
    const { name, description, rows } = linkApiTable(table);

    return (
        <div
            id={getApiId(name)}
            data-quick-item={name}
            // Out of view it costs nothing, so what moves above it stays smooth.
            className="group/section mbs-8 [content-visibility:auto] not-first:laptop:mbs-12"
            style={{ containIntrinsicBlockSize: getTableHeight(rows.length) }}
        >
            <div className="flex items-center gap-2">
                <SiteText as="subtitle">{name}</SiteText>
                <SectionLink id={getApiId(name)} title={name} />
            </div>
            <SiteText className="text-muted-foreground">
                <LinkedText text={description} />
            </SiteText>

            {rows.length > 0 && (
                <FramedTable aria-label={`Props of ${name}`} className="mbs-4">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[30%]">Key</TableHead>
                            <TableHead className="w-[45%]">Type</TableHead>
                            <TableHead className="w-[25%]">Default</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row, index) => (
                            <TableRow key={`${row.key}${index}`}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-1">
                                        {row.key}
                                        {row.isRequired && (
                                            <SiteText as="span" color="danger">
                                                *
                                            </SiteText>
                                        )}
                                        <CellInfo label={`About ${row.key}`}>
                                            <LinkedText text={row.keyInfo} />
                                        </CellInfo>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <span>
                                            <LinkedText text={row.type} />
                                        </span>
                                        {(row.typeInfo !== undefined ||
                                            row.types.length > 0) && (
                                            <CellInfo
                                                label={`Type of ${row.key}`}
                                                isLong={row.types.length > 0}
                                            >
                                                {row.typeInfo !== undefined && (
                                                    <p>
                                                        <LinkedText
                                                            text={row.typeInfo}
                                                        />
                                                    </p>
                                                )}
                                                {row.types.map((type) => (
                                                    <OwnType
                                                        key={type.name}
                                                        type={type}
                                                    />
                                                ))}
                                            </CellInfo>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {row.defaultValue}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </FramedTable>
            )}
        </div>
    );
}
