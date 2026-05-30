"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NovoClientePage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) {
      toast.error("Informe ao menos o nome do cliente.");
      return;
    }

    setSalvando(true);
    const { error } = await supabase.from("clientes").insert({
      nome: nome.trim(),
      telefone: telefone.trim() || null,
      email: email.trim() || null,
    });
    setSalvando(false);

    if (error) {
      toast.error("Não foi possível salvar: " + error.message);
      return;
    }

    toast.success("Cliente cadastrado com sucesso!");
    router.push("/clientes");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar para clientes
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-[#033e8c]">Novo cliente</h1>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Dados do cliente</CardTitle>
          <CardDescription>
            Preencha as informações para começar a acompanhar essa jornada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Maria Oliveira"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cliente@email.com"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" variant="cta" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar"}
              </Button>
              <Button
                variant="outline"
                render={<Link href="/clientes" />}
                nativeButton={false}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
