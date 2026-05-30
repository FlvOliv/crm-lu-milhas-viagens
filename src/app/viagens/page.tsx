import { supabase } from "@/lib/supabase";
import { ViagensClient, type ViagemCard } from "@/components/viagens/viagens-client";
import { PageHeader } from "@/components/page-header";

export const dynamic = "force-dynamic";

export default async function ViagensPage() {
  const { data: viagensData } = await supabase
    .from("viagens")
    .select(
      "id,cliente_id,destino,data_ida,data_volta,passageiros,valor,status,criado_em"
    )
    .order("criado_em", { ascending: false });
  const viagens = (viagensData ?? []) as Omit<ViagemCard, "cliente_nome">[];

  const clienteIds = [...new Set(viagens.map((v) => v.cliente_id))];
  const { data: clientesData } = clienteIds.length
    ? await supabase.from("clientes").select("id,nome").in("id", clienteIds)
    : { data: [] };
  const nomePorCliente: Record<string, string> = {};
  ((clientesData ?? []) as { id: string; nome: string }[]).forEach((c) => {
    nomePorCliente[c.id] = c.nome;
  });

  const cards: ViagemCard[] = viagens.map((v) => ({
    ...v,
    cliente_nome: nomePorCliente[v.cliente_id] ?? "Cliente",
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Minhas Viagens"
        subtitle="Acompanhe cada jornada, do orçamento à realização."
      />
      <ViagensClient viagens={cards} />
    </div>
  );
}
