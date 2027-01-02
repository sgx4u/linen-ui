"use client";

import type { ReactElement } from "react";

import { JsonViewer } from "@/components/ui/json-viewer";

const GUIDE = {
    titre: "Installation",
    pages: ["installation", "styling", "components"],
    statut: { publié: true },
};

export function JsonViewerWordsDemo(): ReactElement {
    return (
        <JsonViewer
            label="Données de la page"
            value={GUIDE}
            labels={{
                items: (count) =>
                    count === 1 ? "1 élément" : `${count} éléments`,
                copyValue: "Copier la valeur",
                copyPath: "Copier le chemin",
                copied: "Copié",
            }}
            className="w-full max-w-md"
        />
    );
}
