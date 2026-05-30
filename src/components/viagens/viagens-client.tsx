"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Users, MapPin, Search } from "lucide-react";
import { dataDateBR, moeda } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";

export type ViagemCard = {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  destino: string | null;
  data_ida: string | null;
  data_volta: string | null;
  passageiros: number;
  valor: number | null;
  status: string;
};

const FILTROS = [
  { id: "todas", titulo: "Todas" },
  { id: "em_orcamento", titulo: "Em orçamento" },
  { id: "em_decisao", titulo: "Em decisão" },
  { id: "confirmado", titulo: "Confirmado" },
  { id: "realizado", titulo: "Realizado" },
];

const COR_STATUS: Record<string, string> = {
  em_orcamento: "#9aa5b1",
  em_decisao: "#f0ad4e",
  confirmado: "#5cb85c",
  realizado: "#1fa2a6",
};

export function ViagensClient({ viagens }: { viagens: ViagemCard[] }) {
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return viagens.filter((v) => {
      const okStatus = filtro === "todas" || v.status === filtro;
      const okBusca =
        !q ||
        (v.cliente_nome?.toLowerCase().includes(q) ?? false) ||
        (v.destino?.toLowerCase().includes(q) ?? false);
      return okStatus && okBusca;
    });
  }, [viagens, filtro, busca]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <Button
              key={f.id}
              size="sm"
              variant={filtro === f.id ? "default" : "outline"}
              onClick={() => setFiltro(f.id)}
            >
              {f.titulo}
            </Button>
          ))}
        </div>
        <div className="relative lg:max-w-xs lg:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente ou destino..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {lista.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          Nenhuma viagem encontrada com esse filtro. Que tal ajustar a busca?
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((v) => (
            <Card
              key={v.id}
              className="overflow-hidden p-0 transition-shadow hover:shadow-md"
            >
              <div
                className="h-1.5"
                style={{ backgroundColor: COR_STATUS[v.status] ?? "#9aa5b1" }}
              />
              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold text-[#033e8c]">
                      <MapPin className="size-4 shrink-0 text-[#1fa2a6]" />
                      <span className="truncate">{v.destino ?? "—"}</span>
                    </p>
                    <Link
                      href={`/clientes/${v.cliente_id}`}
                      className="text-sm text-[#007bff] hover:underline"
                    >
                      {v.cliente_nome}
                    </Link>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
                <div className="space-y-1.5 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <CalendarClock className="size-4 text-[#1fa2a6]" />
                    {dataDateBR(v.data_ida)} → {dataDateBR(v.data_volta)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="size-4 text-[#1fa2a6]" />
                    {v.passageiros} passageiro(s)
                  </p>
                </div>
                <p className="text-lg font-bold text-[#033e8c]">
                  {moeda(v.valor)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
