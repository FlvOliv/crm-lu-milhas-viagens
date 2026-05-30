import Link from "next/link";
import {
  Users,
  Plane,
  CircleDollarSign,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { moeda, iniciais } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { MetricCard } from "@/components/metric-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { LeadsChart } from "@/components/dashboard/leads-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const agora = new Date();
  const inicioMes = new Date(
    Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), 1)
  ).toISOString();

  const [
    { count: totalClientes },
    { count: leadsAbertos },
    { data: aceitasData },
    { data: leadsStatusData },
    { data: leadsRecentesData },
  ] = await Promise.all([
    supabase.from("clientes").select("*", { count: "exact", head: true }),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .in("status", ["novo", "em_andamento"]),
    supabase
      .from("cotacoes")
      .select("valor")
      .eq("status", "aceita")
      .gte("criado_em", inicioMes),
    supabase.from("leads").select("status"),
    supabase
      .from("leads")
      .select("id,destino,status,cliente_id,criado_em")
      .order("criado_em", { ascending: false })
      .limit(5),
  ]);

  const aceitas = (aceitasData ?? []) as { valor: number | null }[];
  const totalAceitas = aceitas.length;
  const valorAceitas = aceitas.reduce((s, c) => s + (Number(c.valor) || 0), 0);

  const ordem = ["novo", "em_andamento", "ganho", "perdido"] as const;
  const rotulos: Record<string, string> = {
    novo: "Novo",
    em_andamento: "Em andamento",
    ganho: "Ganho",
    perdido: "Perdido",
  };
  const cores: Record<string, string> = {
    novo: "#9aa5b1",
    em_andamento: "#f0ad4e",
    ganho: "#5cb85c",
    perdido: "#d9534f",
  };
  const leadsStatus = (leadsStatusData ?? []) as { status: string }[];
  const contagem: Record<string, number> = {};
  leadsStatus.forEach((l) => {
    contagem[l.status] = (contagem[l.status] || 0) + 1;
  });
  const dadosGrafico = ordem.map((st) => ({
    status: rotulos[st],
    total: contagem[st] || 0,
    fill: cores[st],
  }));

  const recentes = (leadsRecentesData ?? []) as {
    id: string;
    destino: string | null;
    status: string;
    cliente_id: string;
  }[];
  const idsClientes = [...new Set(recentes.map((l) => l.cliente_id))];
  const { data: clientesRecData } = idsClientes.length
    ? await supabase.from("clientes").select("id,nome").in("id", idsClientes)
    : { data: [] };
  const nomePorId: Record<string, string> = {};
  ((clientesRecData ?? []) as { id: string; nome: string }[]).forEach((c) => {
    nomePorId[c.id] = c.nome;
  });

  return (
    <div className="space-y-8">
      <PageHeader title="Início" subtitle="Uma visão clara do seu dia." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Clientes"
          value={String(totalClientes ?? 0)}
          icon={Users}
          accent="#007bff"
          hint="Total cadastrado"
        />
        <MetricCard
          label="Leads em aberto"
          value={String(leadsAbertos ?? 0)}
          icon={TrendingUp}
          accent="#f0ad4e"
          hint="Novos + em andamento"
        />
        <MetricCard
          label="Cotações aceitas no mês"
          value={String(totalAceitas)}
          icon={CircleDollarSign}
          accent="#5cb85c"
        />
        <MetricCard
          label="Valor aceito no mês"
          value={moeda(valorAceitas)}
          icon={Plane}
          accent="#1fa2a6"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-[#033e8c]">Leads por status</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadsChart data={dadosGrafico} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#033e8c]">Atenção do dia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentes.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Ainda não há leads por aqui. Que tal começar um?
              </p>
            ) : (
              recentes.map((l) => {
                const nome = nomePorId[l.cliente_id] ?? "Cliente";
                return (
                  <Link
                    key={l.id}
                    href={`/clientes/${l.cliente_id}`}
                    className="group flex items-center gap-3 rounded-xl border p-3 transition-colors hover:border-[#007bff]/40 hover:bg-[#007bff]/5"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#007bff]/10 text-xs font-semibold text-[#007bff]">
                      {iniciais(nome)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{nome}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {l.destino ?? "—"}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                    <ChevronRight className="size-4 text-muted-foreground transition-colors group-hover:text-[#007bff]" />
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
