# Quanto Vale a Minha Conta

Aplicação web client-side para estimativa de valor de mercado de contas de Call of Duty: Mobile (CODM), baseada na composição do inventário por nível de raridade e no status de vínculos de autenticação da conta.

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Arquitetura e Tecnologias](#2-arquitetura-e-tecnologias)
3. [Estrutura de Diretórios](#3-estrutura-de-diretórios)
4. [Regras de Negócio e Motor de Cálculo](#4-regras-de-negócio-e-motor-de-cálculo)
5. [Fluxo de Integração com WhatsApp](#5-fluxo-de-integração-com-whatsapp)
6. [Parametrização e Manutenção](#6-parametrização-e-manutenção)
7. [Execução em Ambiente Local](#7-execução-em-ambiente-local)
8. [Implantação (Deploy)](#8-implantação-deploy)

---

## 1. Visão Geral

O sistema disponibiliza uma interface interativa para precificação preliminar de contas digitais. O usuário informa a quantidade de itens em cada categoria de raridade e a situação cadastral dos vínculos da conta, obtendo em tempo real o valor estimado em moeda local (BRL) e um resumo estruturado pronto para envio aos canais de atendimento comercial.

Principais capacidades:
- Cálculo reativo em tempo real, sem recarregamento de página ou dependência de backend.
- Suporte simultâneo a preços unitários fixos e faixas de avaliação (valor mínimo e máximo).
- Aplicação automática de fator de depreciação fixo por vínculo excluído.
- Roteamento de atendimento multi-operador via API de links do WhatsApp (`wa.me`) com payload pré-formatado.
- Acesso centralizado aos grupos oficiais de negociação.

---

## 2. Arquitetura e Tecnologias

A aplicação foi construída sob arquitetura estática modular (Single-Page Application sem frameworks externos), priorizando baixa latência de carregamento, zero dependências de produção e simplicidade operacional.

- **Marcação:** HTML5 semântico (`index.html`), com atributos de acessibilidade (`aria-label`, `aria-disabled`, `aria-modal`, `role="dialog"`).
- **Estilização:** CSS3 modularizado por responsabilidade funcional, utilizando Custom Properties (`:root`), CSS Grid, Flexbox e componentes em 3D glassmorphism (`backdrop-filter`).
- **Lógica de Aplicação:** JavaScript ES6+ nativo, dividido em módulos de configuração, utilitários de formatação e roteamento, motor de cálculo e renderização de componentes dinâmicos.
- **Servidor de Desenvolvimento:** Script Node.js nativo (`server.js`) utilizando exclusivamente os módulos internos `http`, `fs` e `path`, com validação contra travessia de diretório (*path traversal*).

---

## 3. Estrutura de Diretórios

```text
Projeto Quanto Vale/
├── index.html                  # Documento principal e estrutura semântica das seções
├── server.js                   # Servidor HTTP estático para execução local
├── README.md                   # Documentação técnica do projeto
└── assets/
    ├── img/
    │   └── codm-logo.png       # Ativo gráfico institucional exibido no topo e rodapé
    ├── css/
    │   ├── base.css            # Variáveis globais de tema, reset e tipografia
    │   ├── buttons.css         # Sistema de botões em 3D glassmorphism e estados de interação
    │   ├── layout.css          # Header fixo, seção hero, grade institucional, modal e rodapé
    │   ├── calculator.css      # Grade de cards, controles numéricos, vínculos e painel de resumo
    │   ├── groups.css          # Seção de grupos oficiais e chamada para anúncio
    │   └── responsive.css      # Regras de adaptação para tablets e dispositivos móveis
    └── js/
        ├── config.js           # Parâmetros de negócio, tabela de preços, contatos e links
        ├── utils.js            # Formatação monetária (BRL), vinculação de links e modal de atendimento
        ├── calculator.js       # Estado da calculadora, regras de desconto e geração do resumo
        └── groups.js           # Renderização dinâmica dos canais de grupo
```

**Nota sobre ordem de carregamento:** No arquivo `index.html`, `assets/css/responsive.css` deve permanecer como a última folha de estilo para preservar a cascata de *media queries*, e `assets/js/config.js` deve preceder os demais scripts por expor a constante global `CONFIG`.

---

## 4. Regras de Negócio e Motor de Cálculo

Toda a lógica de avaliação reside em `assets/js/calculator.js` e consome os parâmetros declarados em `assets/js/config.js`.

### 4.1. Tabela Base de Ativos

| Identificador (`id`)  | Categoria            | Valor Mínimo (BRL) | Valor Máximo (BRL) | Tipo de Cálculo |
|-----------------------|----------------------|--------------------|--------------------|-----------------|
| `personagem-mitico`   | Personagem Mítico    | R$ 50,00           | R$ 100,00          | Intervalo       |
| `arma-mitica`         | Arma Mítica          | R$ 100,00          | R$ 100,00          | Fixo            |
| `personagem-lendario` | Personagem Lendário  | R$ 70,00           | R$ 70,00           | Fixo            |
| `arma-lendaria`       | Arma Lendária        | R$ 50,00           | R$ 50,00           | Fixo            |
| `armas-epicas`        | Armas Épicas         | R$ 0,20            | R$ 0,20            | Fixo (unitário) |
| `armas-azuis`         | Armas Azuis          | R$ 0,05            | R$ 0,05            | Fixo (unitário) |

### 4.2. Fórmula de Apuração Bruta

Para cada item `i` do catálogo com quantidade inteira não negativa `q_i`:

```text
SubtotalMin(i) = q_i * min_i
SubtotalMax(i) = q_i * max_i

BrutoMin = Soma(SubtotalMin(i))
BrutoMax = Soma(SubtotalMax(i))
```

Quando `BrutoMin === BrutoMax`, o sistema apresenta um valor único. Quando `BrutoMin !== BrutoMax` (presença de itens com faixa de preço), o painel exibe o intervalo estimado (`R$ BrutoMin - R$ BrutoMax`).

### 4.3. Política de Desconto por Vínculos Excluídos

1. O usuário informa o total de vínculos existentes na conta (`links.total >= 0`).
2. Enquanto `links.total === 0`, o campo de vínculos excluídos permanece bloqueado (`is-disabled`).
3. O número de vínculos excluídos é automaticamente limitado ao intervalo `0 <= links.excluded <= links.total`.
4. **Regra de depreciação fixa (não cumulativa):** Caso exista ao menos um vínculo excluído (`links.excluded > 0`), aplica-se um desconto único de **40%** (`discountPerExcluded: 0.40`) sobre o montante bruto, independentemente da quantidade total de vínculos excluídos:

```text
FatorDesconto = (links.excluded > 0) ? CONFIG.discountPerExcluded : 0

LiquidoMin = BrutoMin * (1 - FatorDesconto)
LiquidoMax = BrutoMax * (1 - FatorDesconto)
```

5. Quando o desconto está ativo, o painel de resumo preserva a rastreabilidade exibindo o valor bruto original tachado, o percentual aplicado, a relação de vínculos excluídos e o novo valor líquido estimado.

---

## 5. Fluxo de Integração com WhatsApp

O módulo `assets/js/utils.js` gerencia a comunicação externa sem necessidade de integração com APIs intermediárias:

1. Sempre que o estado da calculadora sofre alteração, `calculator.js` recompõe o texto do resumo contendo:
   - Lista de categorias com quantidade maior que zero;
   - Quantidade total de vínculos e vínculos excluídos (quando informados);
   - Percentual de desconto aplicado e valor bruto sem desconto (quando aplicável);
   - Valor estimado final.
2. Ao acionar qualquer gatilho de WhatsApp (`[data-link="whatsapp"]` ou `#sendWhats`), o evento padrão de navegação é interceptado e o modal de seleção de operador (`.wa-modal`) é exibido.
3. O modal lista todos os operadores cadastrados em `CONFIG.whatsappContacts`, anexando a cada link o parâmetro `text` codificado via `encodeURIComponent`.

---

## 6. Parametrização e Manutenção

Alterações operacionais rotineiras não exigem edição de HTML, CSS ou lógica JavaScript. Todos os parâmetros ficam centralizados em `assets/js/config.js`:

- **`whatsappContacts`**: Array de objetos `{ label, number, display }`. O campo `number` deve conter apenas dígitos no padrão internacional (DDI + DDD + número).
- **`socialUrl`**: Destino do atalho de redes sociais (atualmente apontando para a âncora interna `#grupos`).
- **`contactUrl`**: Destino do canal de contato. Quando definido como string vazia (`""`), os links correspondentes recebem automaticamente estado inativo (`.is-off` e `aria-disabled="true"`).
- **`groups`**: Lista ordenada de URLs dos grupos de negociação no WhatsApp.
- **`discountPerExcluded`**: Valor decimal entre `0` e `1` referente ao desconto fixo por existência de vínculo excluído.
- **`items`**: Array de objetos `{ id, name, min, max }` que define os cards renderizados na calculadora.

---

## 7. Execução em Ambiente Local

### Pré-requisitos
- Node.js (versão 16 ou superior) — opcional, recomendado para execução via protocolo HTTP.

### Procedimento via Servidor HTTP Local

No diretório raiz do projeto, execute:

```bash
node server.js
```

Por padrão, a aplicação estará disponível em:

```text
http://localhost:5500
```

Para utilizar uma porta customizada (exemplo: porta `8080`):

```bash
# PowerShell (Windows)
$env:PORT=8080; node server.js

# Bash (Linux / macOS)
PORT=8080 node server.js
```

### Procedimento Direto (Sistema de Arquivos)

Por não utilizar módulos ES com restrição de CORS, o arquivo `index.html` também pode ser aberto diretamente em qualquer navegador moderno via protocolo `file://`.

---

## 8. Implantação (Deploy)

Por tratar-se de uma aplicação estática pura na raiz do repositório, a publicação em ambientes como **GitHub Pages**, **Vercel**, **Netlify** ou **Cloudflare Pages** não requer etapa de *build*:

- **Build command:** *(nenhum / deixar em branco)*
- **Output / Publish directory:** `/` (raiz do repositório)

**Nota:** O arquivo `server.js` destina-se exclusivamente ao desenvolvimento local e é ignorado automaticamente por provedores de hospedagem estática.
