"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { moeda } from "@/lib/format";

export type LeadCard = {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  destino: string | null;
  valor: number | null;
  status: string;
};

const COLUNAS = [
  { id: "novo", titulo: "Novo", cor: "#9aa5b1" },
  { id: "em_andamento", titulo: "Em andamento", cor: "#f0ad4e" },
  { id: "ganho", titulo: "Ganho", cor: "#5cb85c" },
  { id: "perdido", titulo: "Perdido", cor: "#d9534f" },
] as const;

export function PipelineBoard({ leadsIniciais }: { leadsIniciais: LeadCard[] }) {
  const [leads, setLeads] = useState<LeadCard[]>(leadsIniciais);
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [colunaAlvo, setColunaAlvo] = useState<string | null>(null);

  async function mover(leadId: string, novoStatus: string) {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.status === novoStatus) return;

    const anterior = lead.status;
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: novoStatus } : l))
    );

    const { error } = await supabase
      .from("leads")
      .update({ status: novoStatus })
      .eq("id", leadId);

    if (error) {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: anterior } : l))
      );
      toast.error("Não foi possível mover o lead: " + error.message);
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {COLUNAS.map((coluna) => {
        const daColuna = leads.filter((l) => l.status === coluna.id);
        const soma = daColuna.reduce((s, l) => s + (Number(l.valor) || 0), 0);
        const ativa = colunaAlvo === coluna.id;

        return (
          <div key={coluna.id} className="flex flex-col">
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: coluna.cor }}
                />
                <span className="text-sm font-semibold">{coluna.titulo}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {daColuna.length}
                </span>
              </div>
              <span className="text-xs font-medium text-[#033e8c]">
                {moeda(soma)}
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (colunaAlvo !== coluna.id) setColunaAlvo(coluna.id);
              }}
              onDragLeave={() =>
                setColunaAlvo((c) => (c === coluna.id ? null : c))
              }
              onDrop={(e) => {
                e.preventDefault();
                setColunaAlvo(null);
                if (arrastando) mover(arrastando, coluna.id);
              }}
              className={
                "flex min-h-44 flex-1 flex-col gap-2 rounded-xl border p-2.5 transition-colors " +
                (ativa
                  ? "border-[#007bff] bg-[#007bff]/5"
                  : "border-transparent bg-muted/40")
              }
            >
              {daColuna.length === 0 ? (
                <p className="px-1 py-8 text-center text-xs text-muted-foreground">
                  Solte um cartão aqui.
                </p>
              ) : (
                daColuna.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={() => setArrastando(lead.id)}
                    onDragEnd={() => setArrastando(null)}
                    className="cursor-grab rounded-xl border bg-card p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
                  >
                    <Link
                      href={`/clientes/${lead.cliente_id}`}
                      className="font-medium text-[#033e8c] hover:underline"
                      draggable={false}
                    >
                      {lead.cliente_nome}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {lead.destino ?? "—"}
                    </p>
                    {lead.valor !== null && (
                      <span className="mt-2 inline-flex rounded-md bg-[#033e8c]/8 px-2 py-0.5 text-xs font-semibold text-[#033e8c]">
                        {moeda(Number(lead.valor))}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
