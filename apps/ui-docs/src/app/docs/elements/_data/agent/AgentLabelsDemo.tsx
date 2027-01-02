"use client";

import { useState, type JSX } from "react";

import {
    Agent,
    AgentConfirmation,
    AgentReasoning,
    AgentTool,
} from "@/components/ui/agent";

const LABELS = {
    thought: "Pensé",
    approve: "Permitir",
    deny: "Rechazar",
    approved: "Permitido",
    denied: "Rechazado",
    input: "Entrada",
    output: "Salida",
    copy: "Copiar",
    copied: "Copiado",
};

export function AgentLabelsDemo(): JSX.Element {
    const [answer, setAnswer] = useState<"approved" | "denied">();

    return (
        <Agent labels={LABELS} lang="es" className="max-w-lg">
            <AgentReasoning duration={2000}>
                Primero busco los archivos.
            </AgentReasoning>
            <AgentTool title="Leí components/ui" output="3 componentes" />
            <AgentConfirmation
                title="¿Añadir el componente Dialog?"
                answer={answer}
                onAnswer={(isApproved) => {
                    setAnswer(isApproved ? "approved" : "denied");
                }}
            />
        </Agent>
    );
}
