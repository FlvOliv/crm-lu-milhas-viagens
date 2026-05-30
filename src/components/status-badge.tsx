import { cn } from "@/lib/utils";

const VERDE = ["ganho", "aceita", "pago", "confirmado", "realizado"];
const VERMELHO = ["perdido", "recusada", "cancelado"];
const AMBAR = ["em_andamento", "enviada", "em_decisao", "pendente"];

const ROTULOS: Record<string, string> = {
  novo: "Novo",
  em_andamento: "Em andamento",
  ganho: "Ganho",
  perdido: "Perdido",
  rascunho: "Rascunho",
  enviada: "Enviada",
  aceita: "Aceita",
  recusada: "Recusada",
  em_orcamento: "Em orçamento",
  em_decisao: "Em decisão",
  confirmado: "Confirmado",
  realizado: "Realizado",
};

type Estilo = { dot: string; classe: string };

function estiloDe(s: string): Estilo {
  if (VERDE.includes(s))
    return {
      dot: "#5cb85c",
      classe: "bg-[#5cb85c]/12 text-[#3d8b3d] border-[#5cb85c]/30",
    };
  if (VERMELHO.includes(s))
    return {
      dot: "#d9534f",
      classe: "bg-[#d9534f]/12 text-[#b52b27] border-[#d9534f]/30",
    };
  if (AMBAR.includes(s))
    return {
      dot: "#f0ad4e",
      classe: "bg-[#f0ad4e]/15 text-[#a96a10] border-[#f0ad4e]/35",
    };
  return {
    dot: "#9aa5b1",
    classe: "bg-[#9aa5b1]/15 text-[#5b5b5b] border-[#9aa5b1]/35",
  };
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const est = estiloDe(s);
  const rotulo = ROTULOS[s] ?? status.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
        est.classe
      )}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: est.dot }}
      />
      {rotulo}
    </span>
  );
}
