import { supabase } from "@/lib/supabase";
import { PipelineBoard, type LeadCard } from "@/components/pipeline/pipeline-board";
import { PageHeader } from "@/components/page-header";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const { data: leadsData } = await supabase
    .from("leads")
    .select("id,cliente_id,destino,status,criado_em")
    .order("criado_em", { ascending: false });
  const leads = (leadsData ?? []) as {
    id: string;
    cliente_id: string;
    destino: string | null;
    status: string;
  }[];

  const clienteIds = [...new Set(leads.map((l) => l.cliente_id))];
  const { data: clientesData } = clienteIds.length
    ? await supabase.from("clientes").select("id,nome").in("id", clienteIds)
    : { data: [] };
  const nomePorCliente: Record<string, string> = {};
  ((clientesData ?? []) as { id: string; nome: string }[]).forEach((c) => {
    nomePorCliente[c.id] = c.nome;
  });

  const leadIds = leads.map((l) => l.id);
  const { data: cotacoesData } = leadIds.length
    ? await supabase
        .from("cotacoes")
        .select("lead_id,valor,criado_em")
        .in("lead_id", leadIds)
        .order("criado_em", { ascending: false })
    : { data: [] };
  const valorPorLead: Record<string, number | null> = {};
  ((cotacoesData ?? []) as { lead_id: string; valor: number | null }[]).forEach(
    (c) => {
      if (!(c.lead_id in valorPorLead)) valorPorLead[c.lead_id] = c.valor;
    }
  );

  const cards: LeadCard[] = leads.map((l) => ({
    id: l.id,
    cliente_id: l.cliente_id,
    cliente_nome: nomePorCliente[l.cliente_id] ?? "Cliente",
    destino: l.destino,
    valor: valorPorLead[l.id] ?? null,
    status: l.status,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline"
        subtitle="Arraste cada negociação pelo caminho até o embarque. As mudanças são salvas automaticamente."
      />
      <PipelineBoard leadsIniciais={cards} />
    </div>
  );
}
