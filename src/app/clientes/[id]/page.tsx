import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail, CalendarClock } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Cliente, Lead, Cotacao, Conversa, Mensagem } from "@/lib/types";
import { dataHora, moeda, iniciais } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

const TH = "text-xs uppercase tracking-wide text-muted-foreground";

export default async function FichaClientePage(
  props: PageProps<"/clientes/[id]">
) {
  const { id } = await props.params;

  const { data: cliente } = await supabase
    .from("clientes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!cliente) {
    notFound();
  }

  const c = cliente as Cliente;

  const { data: leadsData } = await supabase
    .from("leads")
    .select("*")
    .eq("cliente_id", id)
    .order("criado_em", { ascending: false });
  const leads = (leadsData ?? []) as Lead[];

  const leadIds = leads.map((l) => l.id);
  const { data: cotacoesData } = leadIds.length
    ? await supabase
        .from("cotacoes")
        .select("*")
        .in("lead_id", leadIds)
        .order("criado_em", { ascending: false })
    : { data: [] };
  const cotacoes = (cotacoesData ?? []) as Cotacao[];

  const { data: conversasData } = await supabase
    .from("conversas")
    .select("*")
    .eq("cliente_id", id)
    .order("criado_em", { ascending: false });
  const conversas = (conversasData ?? []) as Conversa[];

  const conversaIds = conversas.map((v) => v.id);
  const { data: mensagensData } = conversaIds.length
    ? await supabase
        .from("mensagens")
        .select("*")
        .in("conversa_id", conversaIds)
        .order("criado_em", { ascending: true })
    : { data: [] };
  const mensagens = (mensagensData ?? []) as Mensagem[];

  return (
    <div className="space-y-6">
      <Link
        href="/clientes"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Voltar para clientes
      </Link>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#007bff]/10 text-xl font-bold text-[#007bff]">
            {iniciais(c.nome)}
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#033e8c]">
              {c.nome}
            </h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-4 text-[#1fa2a6]" />
                {c.telefone ?? "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-4 text-[#1fa2a6]" />
                {c.email ?? "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-4 text-[#1fa2a6]" />
                Cliente desde {dataHora(c.criado_em)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="leads">
        <TabsList>
          <TabsTrigger value="leads">Leads ({leads.length})</TabsTrigger>
          <TabsTrigger value="cotacoes">
            Cotações ({cotacoes.length})
          </TabsTrigger>
          <TabsTrigger value="conversas">
            Conversas ({conversas.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="leads" className="mt-4">
          {leads.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não há leads para este cliente.
            </p>
          ) : (
            <Card className="overflow-hidden p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className={TH}>Destino</TableHead>
                    <TableHead className={TH}>Status</TableHead>
                    <TableHead className={TH}>Criado em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">
                        {lead.destino ?? "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={lead.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {dataHora(lead.criado_em)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cotacoes" className="mt-4">
          {cotacoes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não há cotações para este cliente.
            </p>
          ) : (
            <Card className="overflow-hidden p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className={TH}>Valor</TableHead>
                    <TableHead className={TH}>Status</TableHead>
                    <TableHead className={TH}>Criada em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cotacoes.map((cotacao) => (
                    <TableRow key={cotacao.id}>
                      <TableCell className="font-semibold text-[#033e8c]">
                        {moeda(cotacao.valor)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={cotacao.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {dataHora(cotacao.criado_em)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="conversas" className="mt-4 space-y-4">
          {conversas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não há conversas registradas.
            </p>
          ) : (
            conversas.map((conversa) => {
              const msgs = mensagens.filter(
                (m) => m.conversa_id === conversa.id
              );
              return (
                <Card key={conversa.id}>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium capitalize text-muted-foreground">
                      Canal: {conversa.canal ?? "—"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {msgs.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nenhuma mensagem nesta conversa.
                      </p>
                    ) : (
                      msgs.map((mensagem) => {
                        const doAgente = mensagem.remetente === "agente";
                        return (
                          <div
                            key={mensagem.id}
                            className={
                              doAgente
                                ? "ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-[#007bff] px-3.5 py-2 text-sm text-white"
                                : "mr-auto max-w-[80%] rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2 text-sm"
                            }
                          >
                            <p>{mensagem.conteudo}</p>
                            <p
                              className={
                                "mt-1 text-[10px] " +
                                (doAgente ? "text-white/70" : "text-muted-foreground")
                              }
                            >
                              {doAgente ? "Agente" : "Cliente"} ·{" "}
                              {dataHora(mensagem.criado_em)}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
