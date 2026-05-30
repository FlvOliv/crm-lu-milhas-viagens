import Link from "next/link";
import { Plus, Inbox } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Cliente } from "@/lib/types";
import { dataCurta, iniciais } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .order("criado_em", { ascending: false });

  const clientes = (data ?? []) as Cliente[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        subtitle={`${clientes.length} pessoa(s) no seu caderno de viagens`}
      >
        <Button
          variant="cta"
          render={<Link href="/clientes/novo" />}
          nativeButton={false}
        >
          <Plus />
          Novo cliente
        </Button>
      </PageHeader>

      {error ? (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          Não foi possível carregar os clientes: {error.message}
        </div>
      ) : clientes.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Inbox className="size-6" />
          </div>
          <p className="text-muted-foreground">
            Ainda não há clientes por aqui. Que tal cadastrar o primeiro e
            começar uma boa jornada?
          </p>
          <Button
            variant="cta"
            render={<Link href="/clientes/novo" />}
            nativeButton={false}
          >
            <Plus />
            Novo cliente
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
                  Nome
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
                  Telefone
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
                  Email
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
                  Cadastrado em
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientes.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell>
                    <Link
                      href={`/clientes/${cliente.id}`}
                      className="group flex items-center gap-3"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#007bff]/10 text-xs font-semibold text-[#007bff]">
                        {iniciais(cliente.nome)}
                      </span>
                      <span className="font-medium text-[#033e8c] group-hover:underline">
                        {cliente.nome}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {cliente.telefone ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {cliente.email ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {dataCurta(cliente.criado_em)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
