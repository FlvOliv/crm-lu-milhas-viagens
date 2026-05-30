# BRIEFING — CRM Lu Milhas & Viagens

## Para o assistente de código (leia tudo antes de começar)

Você vai evoluir um CRM que **já existe e já funciona**, construído em Next.js e conectado ao Supabase. O objetivo desta etapa é (1) refazer o visual inteiro com a identidade da marca Lu Milhas & Viagens e (2) construir três módulos novos: pipeline de vendas (kanban), "Minhas Viagens" e financeiro.

A referência de produto que queremos alcançar é o AgenteOffice (CRM para agentes de viagem). Não precisamos copiá-lo — precisamos chegar no mesmo nível de acabamento e organização.

### Regras inegociáveis

1. **Não altere o esquema do banco de dados nem a lógica que lê e grava no Supabase**, a menos que um passo abaixo peça explicitamente uma tabela ou coluna nova. Se precisar, me avise antes e me dê o SQL para eu rodar no Supabase.
2. **Trabalhe em ondas, uma de cada vez.** Ao fim de cada onda, pare, me mostre o que mudou e espere meu "ok" antes de seguir. Não escreva tudo de uma vez.
3. **Explique cada passo em linguagem simples.** Não programo; sou quem decide e testa. Quando eu precisar fazer algo fora do terminal (instalar biblioteca, mexer no Supabase, colar um arquivo), diga exatamente o que clicar.
4. **Use apenas ferramentas e bibliotecas gratuitas.** Nada que exija cartão de crédito ou plano pago.
5. **Nunca peça para eu colar senhas ou chaves secretas no chat.** Quando precisar de uma chave, me diga em qual arquivo colá-la eu mesmo, e garanta que esse arquivo está no `.gitignore`.

---

## Identidade visual — Lu Milhas & Viagens

Aplique isto em TODA a interface, de ponta a ponta.

### Cores (use exatamente estes códigos)

Paleta principal (deve dominar — cerca de 70% do visual):
- Azul Principal `#007bff` — cor base da marca, ações principais, links, destaques
- Azul Profundo `#033e8c` — cabeçalhos, menu lateral, sustentação, textos de título
- Grafite `#2e2e2e` — texto corrido, base institucional
- Laranja Entardecer `#f27a1a` — **usar APENAS em chamadas de ação** (botão "Aprovar", "Criar", "Salvar" principal). Nunca como cor de fundo geral.

Paleta auxiliar (cerca de 30% — detalhes e estados):
- Turquesa Viagem `#1fa2a6` — detalhes, ícones, acentos
- Verde Possibilidade `#5cb85c` — estados positivos (ganho, aceito, pago, confirmado)
- Verde Água Moderno `#0aba98` — detalhes modernos, badges
- Cinza Claro `#c7bfbf` — respiro visual, bordas suaves, fundos de seção

Regra de ouro da marca: **o azul é sempre a base; o laranja só aparece em botões de ação.**

Para os status coloridos (leads e cotações), use significado:
- Verde (`#5cb85c`) → ganho, aceita, pago, confirmado
- Vermelho → perdido, recusada
- Amarelo/laranja → em andamento, em decisão, pendente
- Cinza → novo, rascunho

### Tipografia

- Títulos, chamadas e destaques: **Montserrat**
- Textos longos e corpo: **Lato** (ou Open Sans como alternativa)
- Importe as duas do Google Fonts.

### Logo

Tenho o arquivo do logo (`lumilhas_-_novo_logo.png`) — é um globo com um avião e o nome "LUMILHAS e Viagens", sobre fundo escuro. Vou colá-lo na pasta que você indicar. Coloque-o no topo do menu lateral. Como o logo tem fundo escuro, o topo do menu lateral deve ter fundo escuro (use o Azul Profundo `#033e8c` ou o Grafite) para o logo assentar bem.

### Tom e textos da interface

A marca fala como **orientadora consciente** — clara, acolhedora, segura, sem pressão. Aplique isso nos textos da interface (botões, títulos, mensagens vazias):
- Use palavras como: planejamento, clareza, escolha, possibilidade, orientação, experiência, caminho, embarque.
- Evite: "imperdível", "promoção", "corre que acaba", urgência artificial, jargão técnico.
- Exemplo de tela vazia: em vez de "Nenhum dado", escreva algo como "Ainda não há viagens por aqui. Que tal começar uma?".

---

## ONDA 1 — Fundação visual e navegação

Pare ao fim desta onda para eu revisar.

1. Crie um layout base com **menu lateral fixo à esquerda**, com o logo no topo (fundo escuro) e itens de navegação com ícone + texto: Início (dashboard), Clientes, Pipeline, Minhas Viagens, Financeiro. O cabeçalho horizontal antigo sai. O menu deve recolher num ícone "hambúrguer" em telas pequenas (responsivo).
2. Configure as fontes (Montserrat + Lato) e as cores da marca como variáveis de tema reutilizáveis, para o resto do sistema herdar tudo automaticamente.
3. Crie a **página inicial (dashboard)** com:
   - Cartões de métrica no topo: total de clientes, leads em aberto, cotações aceitas no mês, e valor total em cotações aceitas no mês.
   - Um gráfico de leads por status (use uma biblioteca de gráficos leve e gratuita).
   - Uma lista curta de "atenção do dia" (por enquanto pode ser só os leads mais recentes).
4. Refaça as telas que já existem (lista de clientes, ficha do cliente, cadastro) no novo visual: cartões com cantos arredondados, espaçamento confortável, status como etiquetas coloridas por significado, tipografia da marca.

## ONDA 2 — Pipeline de vendas (kanban)

Depois do meu "ok" na Onda 1.

5. Crie a página **Pipeline** como um quadro kanban com colunas por status de lead: novo, em andamento, ganho, perdido. Cada lead é um cartão mostrando nome do cliente, destino e valor (se houver cotação). Eu devo poder **arrastar um cartão de uma coluna para outra**, e isso atualiza o status do lead no Supabase na hora.
6. No topo do kanban, mostre o total de leads e o valor somado por coluna.

## ONDA 3 — Minhas Viagens

Depois do meu "ok" na Onda 2.

7. Crie a página **Minhas Viagens**: cartões por viagem/destino, cada um com destino, nome do cliente, datas, número de passageiros, valor e um selo de status (em orçamento, em decisão, confirmado, realizado). Visual bonito, em grade.
8. Inclua filtros por status no topo (abas ou botões), e uma busca por nome/cliente/destino.
9. Pode ser necessário criar uma tabela nova no Supabase para "viagens" (com campos como destino, cliente, datas, pax, valor, status). Se for, **me proponha o SQL primeiro** e espere eu rodar.

## ONDA 4 — Financeiro

Depois do meu "ok" na Onda 3.

10. Crie a página **Financeiro** com:
    - Cartões de topo: a receber, recebido no mês, comissões do mês.
    - Lista de recebimentos por viagem/cliente, mostrando quanto já foi pago e quanto falta (barra de progresso).
    - Alertas de vencimento (pagamentos a fazer ou a receber com data próxima).
11. Isso provavelmente exige tabelas novas no Supabase (ex.: pagamentos, recebimentos). **Proponha o SQL primeiro** e espere eu rodar antes de programar a tela.

---

## Como quero trabalhar

Comece pela Onda 1. Antes de escrever qualquer código, me diga:
- quais arquivos você vai criar ou alterar,
- quais bibliotecas novas preciso instalar (e o comando),
- e o que muda na aparência.

Depois disso, espere meu "ok" e mãos à obra. Uma onda de cada vez.
