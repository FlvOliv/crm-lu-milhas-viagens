import { Banknote, CircleDollarSign, TrendingUp, CalendarClock } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { moeda, dataDateBR } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { MetricCard } from "@/components/metric-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

type Recebimento = {
  id: string;
  viagem_id: string;
  descricao: string | null;
  valor: number | null;
  vencimento: string | null;
  pago: boolean;
  pago_em: string | null;
};

export default async function FinanceiroPage() {
  const hoje = new Date();
  const prefixoMes = `${hoje.getUTCFullYear()}-${String(
    hoje.getUTCMonth() + 1
  ).padStart(2, "0")}`;
  const hojeISO = hoje.toISOString().slice(0, 10);
  const limiteAlerta = new Date(hoje.getTime() + 10 * 86400000)
    .toISOString()
    .slice(0, 10);

  const [{ data: recData }, { data: comData }, { data: vgData }] =
    await Promise.all([
      supabase
        .from("recebimentos")
        .select("id,viagem_id,descricao,valor,vencimento,pago,pago_em"),
      supabase.from("comissoes").select("valor,data"),
      supabase.from("viagens").select("id,destino,cliente_id"),
    ]);

  const recebimentos = (recData ?? []) as Recebimento[];
  const comissoes = (comData ?? []) as { valor: number | null; data: string | null }[];
  const viagens = (vgData ?? []) as {
    id: string;
    destino: string | null;
    cliente_id: string;
  }[];

  const clienteIds = [...new Set(viagens.map((v) => v.cliente_id))];
  const { data: cliData } = clienteIds.length
    ? await supabase.from("clientes").select("id,nome").in("id", clienteIds)
    : { data: [] };
  const nomeCliente: Record<string, string> = {};
  ((cliData ?? []) as { id: string; nome: string }[]).forEach((c) => {
    nomeCliente[c.id] = c.nome;
  });

  const infoViagem: Record<string, { destino: string; cliente: string }> = {};
  viagens.forEach((v) => {
    infoViagem[v.id] = {
      destino: v.destino ?? "—",
      cliente: nomeCliente[v.cliente_id] ?? "Cliente",
    };
  });

  const aReceber = recebimentos
    .filter((r) => !r.pago)
    .reduce((s, r) => s + (Number(r.valor) || 0), 0);
  const recebidoMes = recebimentos
    .filter((r) => r.pago && r.pago_em?.startsWith(prefixoMes))
    .reduce((s, r) => s + (Number(r.valor) || 0), 0);
  const comissoesMes = comissoes
    .filter((c) => c.data?.startsWith(prefixoMes))
    .reduce((s, c) => s + (Number(c.valor) || 0), 0);

  const porViagem = new Map<string, { total: number; pago: number }>();
  recebimentos.forEach((r) => {
    const atual = porViagem.get(r.viagem_id) ?? { total: 0, pago: 0 };
    atual.total += Number(r.valor) || 0;
    if (r.pago) atual.pago += Number(r.valor) || 0;
    porViagem.set(r.viagem_id, atual);
  });
  const linhasViagem = [...porViagem.entries()]
    .map(([viagemId, v]) => ({
      viagemId,
      destino: infoViagem[viagemId]?.destino ?? "—",
      cliente: infoViagem[viagemId]?.cliente ?? "Cliente",
      total: v.total,
      pago: v.pago,
      falta: v.total - v.pago,
      pct: v.total > 0 ? Math.round((v.pago / v.total) * 100) : 0,
    }))
    .sort((a, b) => b.falta - a.falta);

  const alertas = recebimentos
    .filter((r) => !r.pago && r.vencimento && r.vencimento <= limiteAlerta)
    .sort((a, b) => (a.vencimento! < b.vencimento! ? -1 : 1));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        subtitle="Clareza sobre o que entra, o que falta e suas comissões."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="A receber"
          value={moeda(aReceber)}
          icon={Banknote}
          accent="#f0ad4e"
        />
        <MetricCard
          label="Recebido no mês"
          value={moeda(recebidoMes)}
          icon={CircleDollarSign}
          accent="#5cb85c"
        />
        <MetricCard
          label="Comissões do mês"
          value={moeda(comissoesMes)}
          icon={TrendingUp}
          accent="#007bff"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-[#033e8c]">
              Recebimentos por viagem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {linhasViagem.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ainda não há recebimentos registrados.
              </p>
            ) : (
              linhasViagem.map((l) => (
                <div key={l.viagemId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium">{l.destino}</span>{" "}
                      <span className="text-muted-foreground">
                        · {l.cliente}
                      </span>
                    </div>
                    <span className="shrink-0 text-muted-foreground">
                      Falta {moeda(l.falta)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[#5cb85c] transition-all"
                      style={{ width: `${l.pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Pago {moeda(l.pago)} de {moeda(l.total)} · {l.pct}%
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-[#033e8c]">
              Vencimentos próximos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alertas.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nada vencendo por perto. Está tudo em ordem.
              </p>
            ) : (
              alertas.map((r) => {
                const venceu = r.vencimento! < hojeISO;
                const info = infoViagem[r.viagem_id];
                return (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 rounded-xl border p-3"
                  >
                    <div
                      className={
                        "flex size-9 shrink-0 items-center justify-center rounded-lg " +
                        (venceu
                          ? "bg-[#d9534f]/12 text-[#b52b27]"
                          : "bg-[#f0ad4e]/15 text-[#a96a10]")
                      }
                    >
                      <CalendarClock className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {info?.destino ?? "—"}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {info?.cliente ?? "Cliente"} · {r.descricao ?? "Parcela"}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-medium">{moeda(Number(r.valor) || 0)}</p>
                      <p
                        className={
                          "text-xs " +
                          (venceu ? "text-[#b52b27]" : "text-muted-foreground")
                        }
                      >
                        {venceu ? "Venceu " : "Vence "}
                        {dataDateBR(r.vencimento)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
