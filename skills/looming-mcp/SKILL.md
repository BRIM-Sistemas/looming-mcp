---
name: looming-mcp
description: >-
  Use when connecting, configuring, diagnosing, or operating the Looming payment and
  Brazilian fiscal platform via Model Context Protocol (MCP): Boletos, PIX BACEN
  (cob, cobv, rec, cobr), Cartão, NF-e (Modelo 55 SEFAZ), NFS-e (Padrão Nacional ADN/Sefin),
  Beneficiários, Contas Bancárias, Webhooks, Tokens (lbt_...), or when mentioning
  diagnostico_cobranca_360, diagnostico_fiscal_360, fiscal_preflight_validar, or looming-mcp-proxy.
---

# MCP da Plataforma Looming (Pagamentos e Documentos Fiscais)

## Visão Geral e Modelo de Segurança

O servidor MCP oficial do Looming expõe **159 tools**, **6 resources estáticos**, **8 resource templates** e **4 prompts operacionais** via protocolo oficial **MCP 2025-03-26 (Streamable HTTP)** em `POST /mcp`, `GET /mcp` (SSE/metadados) e `DELETE /mcp`, além de servir o proxy leve stdio sem dependências externas em `GET /mcp/proxy.js`.

O agente opera estritamente sob o contexto do token autenticado com **Defense-in-Depth**:

1. **Escopo do Token (`Authorization: Bearer <TOKEN>`):**
   - **APIKey da Conta / Integrador:** enxerga e opera nos beneficiários, contas, cobranças e documentos fiscais do tenant (e subusuários, se integrador).
   - **Token Escopado de Beneficiário (`lbt_...`):** restringe automaticamente a listagem (`tools/list`) e a execução (`tools/call`) apenas às ferramentas compatíveis com `beneficiarioTokenAllowed: true` e isola estritamente os dados ao único beneficiário vinculado ao token.
2. **Modo Somente-Leitura (`X-Looming-Mcp-Read-Only: true` ou `LOOMING_MCP_READ_ONLY=true`):**
   - Oculta em `tools/list` e bloqueia em `tools/call` (código `MCP_READ_ONLY_MODE`) todas as ferramentas de escrita/mutação (`readOnlyHint: false`). Ideal para sessões de diagnóstico, suporte e conciliação.
3. **Filtro de Domínios (`X-Looming-Mcp-Domains` ou `LOOMING_MCP_DOMAINS`):**
   - Aceita uma lista separada por vírgulas dos 6 domínios válidos para enxugar o contexto do LLM:
     `cobrancas`, `fiscal`, `cadastros`, `cartao`, `webhooks_dashboard`, `tokens_usuarios`.

---

## 1. Como Instalar e Conectar o Servidor MCP

Execute este procedimento quando o usuário pedir para instalar, configurar ou conectar o MCP do Looming, ou quando as tools do servidor `looming` ainda não estiverem disponíveis.

### Passo 1: Parâmetros de Conexão
- **Endpoint HTTP (Produção):** `https://api.looming.com.br/mcp` (ou a URL do ambiente informada pelo usuário; em dev local: `http://localhost:3000/mcp`).
- **Token:** Obtido no painel do Looming em **Configurações → Chaves de API → Conectar Agente de IA (MCP)** (APIKey da conta ou token de beneficiário `lbt_...`). **Nunca invente, commite ou exponha o token em arquivos versionados.**
- **Headers Opcionais do Looming (nomes exatos):**
  - `X-Looming-Mcp-Read-Only: true` (modo somente-leitura)
  - `X-Looming-Mcp-Domains: <dominios_separados_por_virgula>` (valores válidos: `cobrancas`, `fiscal`, `cadastros`, `cartao`, `webhooks_dashboard`, `tokens_usuarios`)

### Passo 2: Configuração por Cliente de IA

#### A) Claude Code (CLI — Streamable HTTP nativo)
```bash
claude mcp add --transport http looming "https://api.looming.com.br/mcp" \
  --header "Authorization: Bearer <SEU_TOKEN_API_OU_LBT>" \
  --header "X-Looming-Mcp-Read-Only: true" \
  --header "X-Looming-Mcp-Domains: cobrancas,fiscal"
```
*(Remova `--header "X-Looming-Mcp-Read-Only: true"` se o usuário desejar habilitar escrita/emissão, e ajuste ou omita `X-Looming-Mcp-Domains` se desejar todos os domínios).*

#### B) Cursor (`.cursor/mcp.json` ou `~/.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "looming": {
      "url": "https://api.looming.com.br/mcp",
      "headers": {
        "Authorization": "Bearer <SEU_TOKEN_API_OU_LBT>",
        "X-Looming-Mcp-Read-Only": "true",
        "X-Looming-Mcp-Domains": "cobrancas,fiscal"
      }
    }
  }
}
```

#### C) VS Code / GitHub Copilot (`.vscode/mcp.json`)
```json
{
  "servers": {
    "looming": {
      "type": "http",
      "url": "https://api.looming.com.br/mcp",
      "headers": {
        "Authorization": "Bearer <SEU_TOKEN_API_OU_LBT>",
        "X-Looming-Mcp-Read-Only": "true",
        "X-Looming-Mcp-Domains": "cobrancas,fiscal"
      }
    }
  }
}
```

#### D) OpenAI Codex CLI (`~/.codex/config.toml`)
```toml
[mcp_servers.looming]
url = "https://api.looming.com.br/mcp"
http_headers = { "Authorization" = "Bearer <SEU_TOKEN_API_OU_LBT>", "X-Looming-Mcp-Read-Only" = "true", "X-Looming-Mcp-Domains" = "cobrancas,fiscal" }
```

#### E) Windsurf (`~/.codeium/windsurf/mcp_config.json`)
```json
{
  "mcpServers": {
    "looming": {
      "serverUrl": "https://api.looming.com.br/mcp",
      "headers": {
        "Authorization": "Bearer <SEU_TOKEN_API_OU_LBT>",
        "X-Looming-Mcp-Read-Only": "true",
        "X-Looming-Mcp-Domains": "cobrancas,fiscal"
      }
    }
  }
}
```

#### F) Claude Desktop (`claude_desktop_config.json` — via Proxy Leve Stdio)
O proxy oficial `looming-mcp-proxy.js` não possui nenhuma dependência externa (roda em qualquer Node.js >= 16):
- Ele já vem incluído nesta skill em `scripts/looming-mcp-proxy.js`; **ou**
- Pode ser baixado diretamente do servidor HTTP sem precisar do repositório local:
  ```bash
  curl -fsSL https://api.looming.com.br/mcp/proxy.js -o ~/.looming-mcp-proxy.js
  ```

Configuração no `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` | Windows: `%APPDATA%\Claude\claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "looming": {
      "command": "node",
      "args": ["/CAMINHO/ABSOLUTO/PARA/looming-mcp-proxy.js"],
      "env": {
        "LOOMING_MCP_URL": "https://api.looming.com.br/mcp",
        "LOOMING_API_TOKEN": "<SEU_TOKEN_API_OU_LBT>",
        "LOOMING_MCP_READ_ONLY": "true",
        "LOOMING_MCP_DOMAINS": "cobrancas,fiscal"
      }
    }
  }
}
```

---

## 2. Fluxo de Decisão Operacional e Tools Compostas (1 Chamada)

Sempre prefira as **4 tools compostas** e os **resources de contexto** antes de encadear múltiplas chamadas granulares:

```dot
digraph looming_mcp_flow {
    "Qual é a tarefa?" [shape=diamond];
    "Diagnosticar Boleto, PIX ou Cartão" [shape=box];
    "Diagnosticar NF-e ou NFS-e" [shape=box];
    "Emitir NF-e ou NFS-e" [shape=box];
    "Auditar chamadas/cotas MCP" [shape=box];

    "Qual é a tarefa?" -> "Diagnosticar Boleto, PIX ou Cartão" [label="Cobrança / Webhook"];
    "Qual é a tarefa?" -> "Diagnosticar NF-e ou NFS-e" [label="Rejeição / Status Fiscal"];
    "Qual é a tarefa?" -> "Emitir NF-e ou NFS-e" [label="Nova Emissão Fiscal"];
    "Qual é a tarefa?" -> "Auditar chamadas/cotas MCP" [label="Telemetria"];

    "Diagnosticar Boleto, PIX ou Cartão" -> "diagnostico_cobranca_360";
    "Diagnosticar NF-e ou NFS-e" -> "diagnostico_fiscal_360";
    "Emitir NF-e ou NFS-e" -> "fiscal_preflight_validar -> nfe_nota_emitir / nfse_nota_emitir (com idempotencyKey)";
    "Auditar chamadas/cotas MCP" -> "mcp_telemetria_obter";
}
```

### As 4 Tools Compostas Principais

| Tool | Domínio | Parâmetros (`inputSchema`) | O que faz em 1 única chamada |
| :--- | :--- | :--- | :--- |
| `diagnostico_cobranca_360` | `cobrancas` | `tipo` (`"boleto"` \| `"pix"` \| `"cartao"`), `uuid` (UUID da cobrança), `consultarBanco` (boolean opcional, padrão `false`) | Agrega os dados da cobrança, histórico de status, consulta opcional em tempo real no banco (boletos), entregas de webhook de cobrança, entregas e falhas recentes dos webhooks do beneficiário e `diagnostico.acoesRecomendadas`. |
| `diagnostico_fiscal_360` | `fiscal` | `modelo` (`"nfe"` \| `"nfse"`), `idOuChave` (UUID da nota ou chave de acesso de 44 dígitos) | Agrega a nota fiscal, lista de eventos fiscais, emitentes/certificados vinculados, webhooks do beneficiário, status consolidado, `alertaCriticoDivergencia` (`E0840`/`E0046`) e `acoesRecomendadas`. |
| `fiscal_preflight_validar` | `fiscal` | `modelo` (`"nfe"` \| `"nfse"`), `uuidBeneficiario` (opcional), `codigoMunicipioIbge` (7 dígitos, opcional), `cTribNac` (6 dígitos, opcional), `payload` (objeto opcional) | Valida **offline** (sem transmitir à SEFAZ/ADN) se há emitente ativo, configuração NFS-e, serviço fiscal IBS/CBS parametrizado, convênio municipal IBGE no ADN e conformidade estrutural do DTO (`CreateNotaDto` / `EmitirNotaDto`). |
| `mcp_telemetria_obter` | `webhooks_dashboard` | `{}` (nenhum) | Retorna as métricas consolidadas (multi-pod via Redis) do tenant/beneficiário: `totals` (`totalCalls`, `totalErrors`, `rateLimitBlocks`, `avgDurationMs`), `byTool`, `byDomain`, `rateLimits` e `recentExecutions`. |

---

## 3. Regras Críticas de Negócio e Segurança Fiscal

### Regra 1: Proibição Absoluta de Reemissão Automática em Erro `E0840` / `E0046` (`NOTA_JA_SUBSTITUIDA`)
Quando uma operação de cancelamento ou substituição de NFS-e retornar **`E0840`**, **`E0046`** ou **`NOTA_JA_SUBSTITUIDA`** (ou quando `diagnostico_fiscal_360` sinalizar `alertaCriticoDivergencia: true`):
- **NUNCA emita nem substitua automaticamente uma nova NFS-e.**
- **Motivo:** Esse código significa que a nota original já consta como substituída na Sefin Nacional (ADN) e já existe uma nota substituta válida gerando obrigação tributária. Emitir outra nota automaticamente causa **duplicidade fiscal e bitributação (ISS/IBS/CBS em dobro)**.
- **Procedimento obrigatório:**
  1. Execute `diagnostico_fiscal_360` com `{ "modelo": "nfse", "idOuChave": "<UUID_DA_NOTA>" }`.
  2. Consulte `nfse_nota_listar` (ou `nfse_nota_obter` e `nfse_nota_eventos_listar`) para localizar e conciliar a nota substituta já emitida.
  3. Apresente os dados da nota substituta ao usuário e aguarde instrução humana explícita antes de qualquer ação fiscal.

### Regra 2: Validação Pre-Flight e `idempotencyKey` Obrigatória na Emissão Fiscal
Antes de chamar `nfe_nota_emitir` ou `nfse_nota_emitir`:
1. Execute `fiscal_preflight_validar` passando `modelo`, `uuidBeneficiario`, `codigoMunicipioIbge` (para NFS-e) e `payload`.
2. Corrija quaisquer `erros` ou `avisos` apontados pelo pre-flight.
3. Na chamada de emissão (`nfe_nota_emitir` ou `nfse_nota_emitir`), **sempre** envie o campo obrigatório **`idempotencyKey`** (string única determinística da operação) para impedir emissões duplicadas em caso de oscilação de rede com a SEFAZ/Sefin.
4. Peça confirmação explícita ao usuário mostrando emitente, tomador/destinatário, valores e ambiente (`tpAmb`: `1` = Produção, `2` = Homologação).

### Regra 3: Máquina de Estados Oficial do Looming
- **Boletos (`status` numérico):**
  - `0` = Em processamento na fila de emissão (`EM_PROCESSAMENTO_FILA`)
  - `1` = Emitido / Registrado em aberto no banco (`EMITIDO_EM_ABERTO`)
  - `2` = Liquidado / Pago (`LIQUIDADO`)
  - `3` = Baixado / Cancelado (`BAIXADO_CANCELADO`)
  - `-1` = Erro de emissão bancária (`ERRO_EMISSAO` — corrija os dados apontados em `boleto_historico_status` e use `boleto_reprocessar`)
- **PIX (`status` string):**
  - Cobranças (`cob`, `cobv`, `cobr`): `ATIVA`, `CONCLUIDA`, `REMOVIDA_PELO_USUARIO_RECEBEDOR`, `REMOVIDA_PELO_PSP`
  - Recorrência Pix Automático (`rec`): `CRIADA`, `APROVADA`, `REJEITADA`, `CANCELADA`
- **NF-e Modelo 55 (`status` string):**
  - `RASCUNHO`, `PROCESSANDO`, `AUTORIZADA`, `REJEITADA`, `DENEGADA`, `CANCELADA`, `ERRO_VALIDACAO`, `ERRO`
- **NFS-e Padrão Nacional (`status` string):**
  - `NUMERADA`, `PROCESSANDO`, `RECONCILIANDO`, `AUTORIZADA`, `REJEITADA`, `CANCELADA`, `SEM_NFSE`, `ERRO`

---

## 4. Resources (`resources/read` & `resources/subscribe`) e Prompts (`prompts/get`)

### Resources Estáticos
- `looming://me/context` — Contexto operacional do tenant autenticado (perfil, escopo de beneficiário `lbt_...`, flag `readOnlySession`, totais de beneficiários/contas e resumo do dashboard). **Leia este resource no início da sessão.**
- `looming://docs/referencia-integracao` — Guia de referência rápida com máquina de estados e regras fiscais.
- `looming://auxiliares/bancos-integrados` — Lista de instituições financeiras integradas no Looming.
- `looming://auxiliares/ufs` — Tabela de Unidades Federativas (UFs).
- `looming://auxiliares/webhook-eventos` — Catálogo oficial de eventos assináveis por família (`boleto.*`, `pix.*`, `nfe.*`, `nfse.*`).
- `looming://me/mcp-telemetry` — Snapshot consolidado de telemetria, auditoria e rate-limit da sessão MCP.

### Resource Templates (Assináveis em Tempo Real via `resources/subscribe`)
Quando conectado via SSE (`GET /mcp` com `Accept: text/event-stream`), o cliente pode assinar qualquer URI abaixo com `resources/subscribe` e receberá notificações `notifications/resources/updated` em tempo real (inclusive disparadas por workers Bull/Redis em outros pods):
- `looming://beneficiarios/{uuid}` — Beneficiário e emitentes fiscais vinculados
- `looming://contas/{uuid}` — Conta bancária (segredos sanitizados) e estatísticas
- `looming://boletos/{uuid}` — Boleto e histórico completo de status
- `looming://pix/{uuid}` — Registro PIX e eventos de webhook
- `looming://pix/contratos/{uuid}` — Contrato de recorrência Pix Automático
- `looming://nfe/notas/{idOuChave}` — NF-e (Modelo 55) e eventos fiscais
- `looming://nfe/notas/{idOuChave}/xml` — XML autorizado (`nfeProc`) da NF-e
- `looming://nfse/notas/{id}` — NFS-e (Padrão Nacional) e eventos fiscais
- `looming://nfse/notas/{id}/xml` — XML autorizado da NFS-e

### Prompts Guiados (`prompts/get`)
- `diagnosticar_cobranca` (`tipo`: `boleto|pix|cartao`, `identificador`: UUID/txid)
- `diagnosticar_nota_fiscal` (`modelo`: `nfe|nfse`, `idOuChave`: UUID ou chave de 44 dígitos)
- `onboarding_beneficiario_completo` (`documento`: CPF/CNPJ, `modalidades`: `cobranca|nfe|nfse|todas`)
- `conciliacao_financeira_periodo` (`dataInicio`: `YYYY-MM-DD`, `dataFim`: `YYYY-MM-DD`, `uuidConta` opcional)

---

## 5. Resumo dos 6 Domínios e Catálogo Completo

Para a referência detalhada de todas as **159 tools** (nomes exatos, domínio, nível de acesso, suporte a token `lbt_...` e flag `readOnlyHint`), consulte [`references/catalogo-tools.md`](references/catalogo-tools.md).

| Domínio (`X-Looming-Mcp-Domains`) | Qtd Tools | Principais Ferramentas |
| :--- | :---: | :--- |
| `cobrancas` | 34 | `diagnostico_cobranca_360`, `boleto_listar`, `boleto_obter`, `boleto_emitir`, `boleto_baixar`, `boleto_consultar_banco`, `boleto_sincronizar_banco`, `boleto_reprocessar`, `pix_listar`, `pix_obter`, `pix_cob_criar`, `pix_cobv_criar`, `pix_rec_criar`, `pix_cobr_criar`, `pix_contrato_listar` |
| `fiscal` | 41 | `diagnostico_fiscal_360`, `fiscal_preflight_validar`, `nfe_nota_emitir`, `nfe_nota_obter`, `nfe_nota_cancelar`, `nfe_nota_eventos_listar`, `nfe_nota_xml_obter`, `nfe_nota_danfe_obter`, `nfe_inutilizacao_criar`, `nfse_nota_emitir`, `nfse_nota_obter`, `nfse_nota_substituir`, `nfse_nota_cancelar`, `nfse_parametros_municipais_consultar`, `nfse_tabelas_rtc_consultar` |
| `cadastros` | 20 | `beneficiario_listar`, `beneficiario_obter`, `beneficiario_ensure` (idempotente), `conta_listar`, `conta_obter`, `conta_criar`, `conta_emitir_boleto_teste`, `banco_listar`, `municipio_listar`, `uf_listar`, `pais_listar` |
| `cartao` | 5 | `cartao_listar`, `cartao_obter`, `cartao_criar`, `cartao_excluir`, `cartao_reenviar_webhook` |
| `webhooks_dashboard` | 36 | `mcp_telemetria_obter`, `beneficiario_webhook_listar`, `beneficiario_webhook_criar`, `beneficiario_webhook_entregas_listar`, `beneficiario_webhook_entrega_reenviar`, `beneficiario_webhook_eventos_catalogo`, `webhook_cobranca_entregas_listar`, `nfe_webhook_entregas_listar`, `dashboard_resumo_geral`, `monitoramento_fila_pdf_saude` |
| `tokens_usuarios` | 23 | `usuario_me`, `token_listar`, `token_criar`, `token_rotacionar`, `beneficiario_api_token_listar`, `beneficiario_api_token_criar` (`lbt_...`), `usuario_filho_listar`, `usuario_filho_criar` |

---

## 6. Erros Comuns e Armadilhas a Evitar

| Erro / Tentação Comum | Correção Obrigatória no Looming MCP |
| :--- | :--- |
| Usar headers genéricos como `X-MCP-Read-Only` ou `X-MCP-Domains: charges,fiscal` | Os nomes exatos dos headers são **`X-Looming-Mcp-Read-Only: true`** e **`X-Looming-Mcp-Domains: cobrancas,fiscal`** (valores em português sem acento: `cobrancas`, `fiscal`, `cadastros`, `cartao`, `webhooks_dashboard`, `tokens_usuarios`). |
| Configurar `npx mcp-remote` no Claude Desktop | Use `command: "node"` com o script zero-dependências `looming-mcp-proxy.js` (incluído em `scripts/looming-mcp-proxy.js` desta skill ou baixado em `GET <URL>/mcp/proxy.js`) e as variáveis `LOOMING_MCP_URL`, `LOOMING_API_TOKEN`, `LOOMING_MCP_READ_ONLY` e `LOOMING_MCP_DOMAINS`. |
| Chamar 4 ou 5 tools separadas para investigar uma cobrança ou nota fiscal | Chame primeiro **`diagnostico_cobranca_360`** (`{ tipo, uuid, consultarBanco }`) ou **`diagnostico_fiscal_360`** (`{ modelo, idOuChave }`), que consolidam tudo em uma única chamada. |
| Tentar reemitir automaticamente uma NFS-e após erro `E0840` / `E0046` (`NOTA_JA_SUBSTITUIDA`) | **Proibido.** Significa que já existe nota substituta ativa na Sefin Nacional. Concilie via `diagnostico_fiscal_360` e `nfse_nota_listar` sem transmitir nova emissão. |
| Emitir `nfe_nota_emitir` ou `nfse_nota_emitir` sem pre-flight ou sem `idempotencyKey` | Sempre valide antes com **`fiscal_preflight_validar`** e sempre informe **`idempotencyKey`** na emissão fiscal. |
| Tentar chamar tools de administração de conta (`token_criar`, `beneficiario_criar`, `usuario_filho_*`) usando um token `lbt_...` | Tokens `lbt_...` são escopados a um único beneficiário. Caso precise criar beneficiários ou gerir tokens da conta, oriente o usuário a usar a APIKey principal do integrador/conta. |
