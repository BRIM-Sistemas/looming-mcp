# Looming MCP

A skill `looming-mcp` conecta agentes à API do Looming por HTTP nativo para consultar boletos, Pix, NF-e, NFS-e, cadastros e webhooks de um beneficiário. O servidor aplica o perfil `restricted_read`, com até 32 ferramentas de leitura. As consultas disponíveis em cada ambiente aparecem em `tools/list`.

## Instalar a skill

```sh
npx skills add https://github.com/BRIM-Sistemas/looming-mcp/tree/develop/skills/looming-mcp
```

A URL seleciona a versão de leitura restrita na branch `develop`.

## Conectar o agente

1. No portal do **ambiente desejado**, abra **Cadastros → Beneficiários**, selecione o beneficiário e gere um token escopado (`lbt_`) em **Tokens de API**.
2. Disponibilize o valor em `LOOMING_API_TOKEN` pelo gerenciador de segredos do cliente ou pelo ambiente do processo. O token deve ficar fora da conversa, do histórico do terminal, dos argumentos de comandos e dos arquivos de configuração versionados.
3. Defina `LOOMING_MCP_URL` com a URL HTTPS terminada em `/mcp` indicada pelo portal desse mesmo ambiente. Inicie o cliente com acesso às duas variáveis.

No piloto de produção, confirme com o administrador a inscrição do operador para aquele beneficiário. Cada operador recebe um token dedicado. Informe o identificador público do registro do token ao administrador e guarde o segredo no cliente. A conexão também precisa sair por uma rede autorizada. Se o agente roda na nuvem, use a saída do serviço que executa as chamadas. Se roda no seu computador, a saída pode ser a VPN da empresa.

No Codex CLI, registre o servidor com o nome da variável que contém o token.

```sh
codex mcp add looming --url "${LOOMING_MCP_URL:?Defina a URL do ambiente}" --bearer-token-env-var LOOMING_API_TOKEN
```

Reabra o agente e peça **“Liste as ferramentas disponíveis no Looming para este beneficiário”**. O catálogo inclui 5 consultas de cobranças, 8 de cadastros, 16 fiscais e 3 de webhooks. A disponibilidade depende dos domínios habilitados e da configuração do ambiente. [Configuração por cliente](skills/looming-mcp/SKILL.md) · [Catálogo de consultas](skills/looming-mcp/references/catalogo-tools.md)
