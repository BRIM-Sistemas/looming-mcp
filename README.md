# Looming MCP

Skill oficial para agentes de Inteligência Artificial (Claude Code, Cursor, VS Code Copilot, Claude Desktop, OpenAI Codex CLI, Windsurf e Antigravity) interagirem diretamente com a plataforma **Looming** de pagamentos bancários e documentos fiscais brasileiros via **Model Context Protocol (MCP 2025-03-26 / Streamable HTTP)**.

## Instalação em 1 Comando

```bash
npx skills add BRIM-Sistemas/looming-mcp
```

Após instalar, peça ao seu agente para **conectar o MCP do Looming** ou diagnosticar/operar cobranças e documentos fiscais. A skill inclui:

- **Guia completo de conexão (`SKILL.md`)** para clientes nativos Streamable HTTP (`POST /mcp`, `GET /mcp`, `DELETE /mcp`) e clientes stdio (`scripts/looming-mcp-proxy.js` — zero dependências externas, compatível com qualquer Node.js >= 16, também servido diretamente via `GET /mcp/proxy.js`).
- **6 Domínios Operacionais (159 Tools, 14 Resources e 4 Prompts):**
  1. `cobrancas` — Boletos Bancários multi-banco e PIX BACEN (`cob`, `cobv`, `rec` Pix Automático e `cobr`).
  2. `fiscal` — NF-e (Modelo 55 SEFAZ) e NFS-e (Padrão Nacional ADN / Sefin Nacional + Reforma Tributária IBS/CBS).
  3. `cadastros` — Beneficiários (`beneficiario_ensure` idempotente), Contas Bancárias, Bancos Integrados, Municípios IBGE, UFs e Países.
  4. `cartao` — Transações de cartão de crédito e débito.
  5. `webhooks_dashboard` — Webhooks de cobrança, Webhooks fiscais NF-e, Webhooks unificados por Beneficiário (`whsec_...`), métricas de Dashboard, fila de PDFs e telemetria MCP consolidada multi-pod.
  6. `tokens_usuarios` — Tokens de API da conta, Subusuários de integrador e Tokens escopados por Beneficiário (`lbt_...`).
- **Tools Compostas de Alta Eficiência (1 chamada):**
  - `diagnostico_cobranca_360` — Diagnóstico 360° de Boleto, PIX ou Cartão (dados + histórico + banco + entregas de webhook + recomendações).
  - `diagnostico_fiscal_360` — Diagnóstico 360° de NF-e ou NFS-e (nota + eventos + certificado + webhooks + detecção de divergência `E0840`/`E0046`).
  - `fiscal_preflight_validar` — Validação pre-flight offline antes de transmitir NF-e ou NFS-e à SEFAZ/ADN.
  - `mcp_telemetria_obter` — Telemetria, auditoria e cotas de rate-limit consolidadas entre todos os pods da API.

## Segurança e Isolamento (Defense-in-Depth)

1. **Escopo do Token:** Suporta tanto **APIKey da Conta/Integrador** quanto **Token Escopado de Beneficiário (`lbt_...`)**, que restringe estritamente a visibilidade e a execução ao único beneficiário vinculado.
2. **Modo Somente-Leitura (`X-Looming-Mcp-Read-Only: true`):** Oculta e bloqueia qualquer tool de escrita/emissão na sessão MCP, permitindo apenas consultas, diagnósticos 360° e validações pre-flight offline.
3. **Filtro de Domínios (`X-Looming-Mcp-Domains`):** Reduz a superfície de ferramentas expostas ao LLM informando apenas os domínios necessários (ex.: `cobrancas,fiscal`).
4. **Zero Segredos no Repositório:** Tokens de API e chaves `lbt_...` são gerados pelo próprio usuário no painel do Looming (**Configurações → Chaves de API → Conectar Agente de IA (MCP)**) e **jamais** devem ser versionados.

Página no diretório de skills: https://skills.sh/BRIM-Sistemas/looming-mcp
