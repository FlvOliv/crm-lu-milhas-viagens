export type Cliente = {
  id: string;
  nome: string;
  telefone: string | null;
  email: string | null;
  criado_em: string;
};

export type Lead = {
  id: string;
  cliente_id: string;
  destino: string | null;
  status: "novo" | "em_andamento" | "ganho" | "perdido";
  criado_em: string;
};

export type Cotacao = {
  id: string;
  lead_id: string;
  valor: number | null;
  status: "rascunho" | "enviada" | "aceita" | "recusada";
  criado_em: string;
};

export type Conversa = {
  id: string;
  cliente_id: string;
  canal: string | null;
  criado_em: string;
};

export type Mensagem = {
  id: string;
  conversa_id: string;
  remetente: "cliente" | "agente";
  conteudo: string | null;
  criado_em: string;
};
