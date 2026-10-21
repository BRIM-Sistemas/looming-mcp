# Catálogo Oficial de Tools do Looming MCP Server (159 Tools)

Este documento lista todas as **159 ferramentas** disponíveis no servidor MCP do Looming, agrupadas pelos 6 valores aceitos no filtro `X-Looming-Mcp-Domains` (`LOOMING_MCP_DOMAINS`).

**Legenda:**
- **Modo:** `Leitura` (`readOnlyHint: true`, permitido com `X-Looming-Mcp-Read-Only: true`) ou `Escrita` (`readOnlyHint: false`).
- **Token `lbt_...`:** `Sim` se a tool pode ser executada com Token Escopado de Beneficiário (`lbt_...`); `Não` se exige APIKey da conta/integrador.
- **Acesso:** `all` (qualquer usuário autenticado), `sem_filho` (conta principal/integrador, bloqueado para subusuário filho) ou `integrador` (exclusivo de conta integradora).

---

## 1. Domínio `cobrancas` (Boletos, PIX BACEN e Diagnóstico 360°) (34 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `boleto_listar` | Leitura | Sim | `all` | Lista boletos emitidos com filtros por período, status, conta, beneficiário, pagador, nossoNúmero, documento e códigoExterno. |
| `boleto_obter` | Leitura | Sim | `all` | Consulta detalhes de um boleto pelo seu UUID (com flag opcional dadosCompleto). |
| `boleto_lote_obter` | Leitura | Não | `all` | Retorna todos os boletos pertencentes a um lote de emissão pelo UUID do lote. |
| `boleto_historico_status` | Leitura | Não | `all` | Retorna a trilha histórica de status de processamento e emissão de um boleto pelo UUID. |
| `boleto_consultar_banco` | Leitura | Não | `all` | Consulta o boleto em tempo real diretamente na API da instituição financeira e retorna o JSON bruto do banco. |
| `boleto_pagadores_listar` | Leitura | Não | `all` | Lista pagadores únicos vinculados a uma conta bancária específica, com filtro opcional por nome ou CPF/CNPJ. |
| `boleto_emitir` | Escrita | Sim | `all` | Emite um lote de boletos bancários (valida regras de DTO e enfileira na fila de emissão bancária). |
| `boleto_atualizar` | Escrita | Não | `all` | Altera dados de um boleto existente pelo UUID e enfileira atualização na instituição financeira se aplicável. |
| `boleto_baixar` | Escrita | Sim | `all` | Solicita a baixa/cancelamento de um boleto na instituição financeira pelo UUID. |
| `boleto_reprocessar` | Escrita | Não | `all` | Reprocessa a emissão de boletos por UUID de lote. |
| `boleto_regenerar_pdfs` | Escrita | Não | `all` | Regenera PDFs no S3 para boletos já emitidos, filtrando por conta, lista de UUIDs ou período. |
| `boleto_pdf_obter` | Leitura | Não | `all` | Gera ou obtém o PDF individual de um boleto pelo UUID. |
| `boleto_excluir` | Escrita | Não | `all` | Exclui boleto(s) por UUID quando status = -1 e quantidade de tentativas >= 15. |
| `boleto_sincronizar_local` | Escrita | Sim | `all` | Reenvia webhooks de boletos já liquidados ou baixados usando dados locais (período de até 180 dias). |
| `boleto_sincronizar_banco` | Escrita | Sim | `all` | Dispara sincronização em tempo real consultando as APIs dos bancos para boletos em aberto (período até 90 dias). |
| `boleto_reenviar_webhook` | Escrita | Não | `all` | Reenvia o último status conhecido de uma lista de boletos (UUIDs) para o webhook configurado. |
| `boleto_reenviar_webhook_batch` | Escrita | Não | `all` | Busca boletos pagos/cancelados por período e múltiplas contas e reenvia os webhooks. |
| `boleto_simular_pagamento` | Escrita | Não | `all` | Simula pagamento de cobrança no ambiente sandbox (Banco Inter) via BOLETO ou PIX. |
| `diagnostico_cobranca_360` | Leitura | Sim | `all` | Agrega em uma única chamada os dados da cobrança (Boleto, PIX ou Cartão), histórico de status, tentativas de entrega de webhook, consulta opcional ao banco e recomendações operacionais. |
| `pix_listar` | Leitura | Sim | `all` | Lista PIX BACEN (contratos de recorrência e cobranças cob/cobv/cobr) com totais por tipo e status. |
| `pix_obter` | Leitura | Sim | `all` | Consulta detalhes de um registro PIX pelo seu UUID interno. |
| `pix_webhooks_listar` | Leitura | Sim | `all` | Lista todos os eventos de webhook associados a um registro PIX pelo UUID. |
| `pix_webhook_reenviar` | Escrita | Sim | `all` | Reenvia o webhook de um PIX específico para o endpoint configurado na conta. |
| `pix_cob_criar` | Escrita | Sim | `all` | Cria ou revisa uma cobrança PIX imediata (BACEN cob), com ou sem txid explícito. |
| `pix_cob_consultar` | Leitura | Sim | `all` | Consulta uma cobrança PIX imediata (cob) pelo txid. |
| `pix_cobv_criar` | Escrita | Sim | `all` | Cria ou revisa uma cobrança PIX com vencimento (BACEN cobv), com ou sem txid explícito. |
| `pix_cobv_consultar` | Leitura | Sim | `all` | Consulta uma cobrança PIX com vencimento (cobv) pelo txid. |
| `pix_rec_criar` | Escrita | Sim | `all` | Cria um contrato de recorrência PIX Automático (BACEN POST /rec). Não inclua chave PIX no payload. |
| `pix_rec_consultar` | Leitura | Sim | `all` | Consulta um contrato de recorrência PIX pelo idRec. |
| `pix_rec_atualizar` | Escrita | Sim | `all` | Revisa ou cancela um contrato de recorrência PIX pelo idRec (BACEN PATCH /rec/{idRec}). |
| `pix_cobr_criar` | Escrita | Sim | `all` | Cria uma cobrança recorrente do ciclo PIX Automático (BACEN cobr), com ou sem txid. |
| `pix_cobr_consultar` | Leitura | Sim | `all` | Consulta uma cobrança recorrente PIX (cobr) pelo txid. |
| `pix_contrato_listar` | Leitura | Sim | `all` | Lista contratos de Pix Automático (recorrência) com contagem por status e filtros por empresa, pagador, contrato, periodicidade, conta, banco, valor e período. |
| `pix_contrato_obter` | Leitura | Sim | `all` | Retorna os detalhes completos de um contrato de Pix Automático (recorrência) pelo UUID, incluindo política de retentativa, QR Code, jornada e histórico. |

## 2. Domínio `fiscal` (NF-e Modelo 55, NFS-e Padrão Nacional, Pre-Flight e Diagnóstico 360°) (41 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `diagnostico_fiscal_360` | Leitura | Sim | `all` | Agrega dados da NF-e (Modelo 55) ou NFS-e (Padrão Nacional ADN), lista de eventos fiscais, situação do certificado do emitente e análise de rejeições ou divergência de estado (E0840/E0046). |
| `fiscal_preflight_validar` | Leitura | Sim | `all` | Simula e valida offline os requisitos de emissão de uma NF-e (Modelo 55) ou NFS-e (Padrão Nacional) — emitente ativo, validade de certificado, convênio municipal IBGE e estrutura do payload — sem transmitir para a SEFAZ/ADN. |
| `nfe_emitente_listar` | Leitura | Sim | `all` | Lista todos os emitentes NF-e cadastrados no tenant. |
| `nfe_emitente_obter` | Leitura | Sim | `all` | Obtém os dados de um emitente NF-e pelo ID (UUID). |
| `nfe_beneficiario_emitentes_listar` | Leitura | Sim | `all` | Lista os emitentes NF-e (produção e homologação) vinculados a um beneficiário pelo UUID. |
| `nfe_beneficiario_emitente_configurar` | Escrita | Sim | `all` | Cria ou atualiza o cadastro de emitente NF-e (produção ou homologação) para um beneficiário. |
| `nfe_emitente_copiar_de_producao` | Escrita | Sim | `all` | Copia os dados cadastrais do emitente NF-e de produção para o ambiente de homologação. |
| `nfe_emitente_ressincronizar` | Escrita | Sim | `all` | Ressincroniza dados cadastrais e certificado PFX (opcional em base64) de um emitente NF-e. |
| `nfe_certificado_listar` | Leitura | Sim | `all` | Lista os certificados digitais A1 vinculados a um emitente NF-e. |
| `nfe_certificado_enviar` | Escrita | Sim | `all` | Faz upload de um certificado digital e-CNPJ A1 (.pfx em base64) e senha para um emitente NF-e. |
| `nfe_serie_listar` | Leitura | Sim | `all` | Lista todas as séries de numeração NF-e cadastradas para um emitente. |
| `nfe_serie_criar` | Escrita | Sim | `all` | Cria uma nova série de numeração NF-e (modelo 55) para um emitente. |
| `nfe_nota_emitir` | Escrita | Sim | `all` | Emite uma NF-e modelo 55 (suporta modo assíncrono ou síncrono com long-polling e idempotencyKey). |
| `nfe_nota_obter` | Leitura | Sim | `all` | Consulta uma NF-e pelo ID (UUID) ou pela chave de acesso de 44 dígitos (chNFe). |
| `nfe_nota_cancelar` | Escrita | Sim | `all` | Solicita o cancelamento (evento 110111) de uma NF-e autorizada informando justificativa (15 a 255 caracteres). |
| `nfe_nota_eventos_listar` | Leitura | Sim | `all` | Lista todos os eventos fiscais vinculados a uma NF-e pelo ID (UUID) ou chave de acesso. |
| `nfe_nota_xml_obter` | Leitura | Sim | `all` | Retorna URL assinada temporária (S3) para download do XML autorizado (nfeProc) da NF-e. |
| `nfe_nota_evento_xml_obter` | Leitura | Sim | `all` | Retorna URL assinada temporária (S3) do XML de resposta (procEventoNFe) de um evento da NF-e. |
| `nfe_nota_danfe_obter` | Leitura | Sim | `all` | Gera o DANFE em PDF a partir do XML autorizado da NF-e e retorna o conteúdo codificado em base64. |
| `nfe_inutilizacao_criar` | Escrita | Sim | `all` | Solicita a inutilização de uma faixa de numeração NF-e (modelo 55) junto à SEFAZ. |
| `nfe_inutilizacao_obter` | Leitura | Sim | `all` | Consulta o status e protocolo de uma inutilização NF-e pelo ID (UUID). |
| `nfe_inutilizacao_xml_obter` | Leitura | Sim | `all` | Retorna URL assinada temporária (S3) do XML homologado (procInutNFe) de uma inutilização NF-e. |
| `nfe_endpoints_uf_listar` | Leitura | Sim | `all` | Lista os endpoints autorizadores da SEFAZ filtrando por UF e ambiente (tpAmb). |
| `nfse_emitente_config_obter` | Leitura | Sim | `all` | Obtém a configuração municipal e tributária NFS-e (opSimpNac, regEspTrib, serieDpsDefault, cLocEmi) de um emitente. |
| `nfse_emitente_config_salvar` | Escrita | Sim | `all` | Cria ou atualiza a configuração NFS-e (opSimpNac, regEspTrib, serieDpsDefault, cLocEmi, regApTribSN, cstPisCofins) de um emitente. |
| `nfse_serie_listar` | Leitura | Sim | `all` | Lista as séries DPS de NFS-e de um emitente filtradas por ambiente (tpAmb: 1 ou 2). |
| `nfse_serie_criar` | Escrita | Sim | `all` | Cria uma nova série DPS de NFS-e para um emitente. |
| `nfse_servicos_fiscais_listar` | Leitura | Sim | `all` | Lista as configurações de serviços fiscais (IBS/CBS/NBS) de um emitente NFS-e. |
| `nfse_servico_fiscal_salvar` | Escrita | Sim | `all` | Cria ou atualiza a parametrização IBS/CBS/NBS de um código de tributação nacional (cTribNac) para um emitente. |
| `nfse_servico_fiscal_desativar` | Escrita | Sim | `all` | Desativa a configuração de um código de serviço fiscal (cTribNac) de um emitente. |
| `nfse_parametros_municipais_consultar` | Leitura | Sim | `all` | Consulta convênio, alíquota e preflight ADN de parâmetros municipais por código IBGE (cMun) e código de serviço (cTribNac). |
| `nfse_tabelas_rtc_consultar` | Leitura | Sim | `all` | Retorna o catálogo oficial de tabelas RTC (IBS/CBS) por leiaute (V101 ou NT009). |
| `nfse_nota_listar` | Leitura | Sim | `all` | Lista notas NFS-e com filtros por emitente, beneficiário, status, busca textual, período e paginação. |
| `nfse_nota_obter` | Leitura | Sim | `all` | Consulta detalhes de uma NFS-e pelo ID (UUID), incluindo indicação de substituição em curso quando aplicável. |
| `nfse_nota_emitir` | Escrita | Sim | `all` | Emite uma NFS-e de forma síncrona no Padrão Nacional ADN/Sefin. |
| `nfse_nota_substituir` | Escrita | Sim | `all` | Substitui uma NFS-e autorizada por uma nova nota substituta vinculada (evento 105102). |
| `nfse_nota_cancelar` | Escrita | Sim | `all` | Solicita o cancelamento (evento 101101) de uma NFS-e autorizada. |
| `nfse_nota_reprocessar` | Escrita | Sim | `all` | Reprocessa uma NFS-e elegível pelo seu ID (UUID). |
| `nfse_nota_eventos_listar` | Leitura | Sim | `all` | Lista todos os eventos fiscais vinculados a uma NFS-e pelo ID (UUID). |
| `nfse_nota_xml_obter` | Leitura | Sim | `all` | Obtém o XML autorizado da NFS-e (tipo="nfse") ou o XML da DPS assinada (tipo="dps") pelo ID da nota. |
| `nfse_nota_danfse_obter` | Leitura | Sim | `all` | Gera o DANFSe em PDF a partir do XML autorizado da NFS-e e retorna o conteúdo em base64. |

## 3. Domínio `cadastros` (Beneficiários, Contas Bancárias, Bancos, Municípios, UFs e Países) (20 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `beneficiario_listar` | Leitura | Não | `all` | Lista beneficiários cadastrados no escopo do token com filtros por status, busca textual (q), limit e offset. |
| `beneficiario_obter` | Leitura | Não | `all` | Retorna os dados de um beneficiário pelo seu UUID. |
| `beneficiario_criar` | Escrita | Não | `all` | Cadastra um novo beneficiário no escopo do token. |
| `beneficiario_ensure` | Escrita | Não | `all` | Retorna o beneficiário ativo existente para o CPF/CNPJ informado ou cria um novo de forma idempotente no escopo do tenant. |
| `beneficiario_atualizar` | Escrita | Não | `all` | Atualiza dados cadastrais de um beneficiário pelo UUID. |
| `beneficiario_alterar_status` | Escrita | Não | `all` | Ativa ou inativa um beneficiário pelo UUID. |
| `beneficiario_excluir` | Escrita | Não | `all` | Exclui um beneficiário pelo UUID. |
| `conta_listar` | Leitura | Não | `all` | Lista as contas bancárias cadastradas no escopo do token com filtros por status, tipo, busca (q), bancos, limit e offset. |
| `conta_obter` | Leitura | Não | `all` | Retorna os detalhes de uma conta bancária pelo UUID (segredos filtrados automaticamente para token de filho). |
| `conta_estatisticas` | Leitura | Não | `all` | Retorna estatísticas de boletos de uma conta bancária no período (contagens por evento, ticket médio, sincronizados e resumo do dia). |
| `conta_criar` | Escrita | Não | `all` | Cadastra uma nova conta bancária vinculada a um beneficiário e instituição financeira. |
| `conta_atualizar` | Escrita | Não | `all` | Atualiza dados ou credenciais de uma conta bancária pelo UUID. |
| `conta_alterar_status` | Escrita | Não | `all` | Ativa ou inativa uma conta bancária pelo UUID. |
| `conta_excluir` | Escrita | Não | `all` | Exclui uma conta bancária pelo UUID. |
| `conta_emitir_boleto_teste` | Escrita | Não | `all` | Emite um boleto de teste (R$ 5,00, vencimento D+5) para validar a integração da conta bancária informada. |
| `banco_listar` | Leitura | Sim | `all` | Lista as instituições financeiras cadastradas (todas ou apenas as integradas ao Looming). |
| `banco_indicadores` | Leitura | Não | `all` | Retorna os bancos integrados com indicadores de uso no escopo do tenant. |
| `municipio_listar` | Leitura | Sim | `all` | Lista municípios brasileiros com código IBGE, permitindo filtrar por sigla da UF e busca por nome/código. |
| `uf_listar` | Leitura | Sim | `all` | Lista todas as Unidades Federativas (UFs) cadastradas. |
| `pais_listar` | Leitura | Sim | `all` | Lista os países cadastrados no sistema. |

## 4. Domínio `cartao` (Pagamentos por Cartão de Crédito e Débito) (5 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `cartao_listar` | Leitura | Não | `all` | Lista pagamentos com cartão de crédito/débito com filtros por status, conta, beneficiário, pagador e período. |
| `cartao_obter` | Leitura | Não | `all` | Consulta detalhes de um pagamento por cartão pelo UUID (com flag opcional dadosCompleto). |
| `cartao_criar` | Escrita | Não | `all` | Cria um lote de cobranças por cartão de crédito/débito e enfileira o processamento. |
| `cartao_excluir` | Escrita | Não | `all` | Exclui pagamento(s) com cartão por UUID quando status = -1 ou 2. |
| `cartao_reenviar_webhook` | Escrita | Não | `all` | Reenvia o último status de uma lista de pagamentos com cartão (UUIDs) para o webhook da conta. |

## 5. Domínio `webhooks_dashboard` (Webhooks, Dashboard, Fila de PDFs e Telemetria MCP) (36 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `mcp_telemetria_obter` | Leitura | Sim | `all` | Retorna as métricas de uso das tools MCP do tenant autenticado, cotas de rate-limit (anti-loop) e trilha recente de auditoria. |
| `webhook_listar` | Leitura | Não | `all` | Lista as configurações de webhooks gerais/cobrança cadastradas no tenant. |
| `webhook_obter` | Leitura | Não | `all` | Consulta a configuração de um webhook de cobrança pelo UUID. |
| `webhook_criar` | Escrita | Não | `all` | Cadastra um novo endpoint de webhook de cobrança (boletos/PIX/cartão). |
| `webhook_atualizar` | Escrita | Não | `all` | Atualiza nome, URL ou token de um webhook de cobrança pelo UUID. |
| `webhook_excluir` | Escrita | Não | `all` | Exclui uma configuração de webhook de cobrança pelo UUID. |
| `webhook_cobranca_entregas_listar` | Leitura | Não | `all` | Lista o histórico de entregas de webhooks de cobrança (boletos, PIX, cartão) com filtros por situação, tipo, conta e período. |
| `webhook_cobranca_entrega_obter` | Leitura | Não | `all` | Retorna payload, resposta HTTP e histórico de tentativas de uma entrega webhookCobranca pelo ID numérico. |
| `nfe_webhook_listar` | Leitura | Não | `all` | Lista os endpoints de webhook fiscal NF-e do tenant (com cursor e totalAtivos). |
| `nfe_webhook_obter` | Leitura | Não | `all` | Consulta detalhes de um endpoint de webhook fiscal NF-e pelo ID (UUID). |
| `nfe_webhook_criar` | Escrita | Não | `all` | Cadastra um novo endpoint de webhook fiscal NF-e e retorna o segredo HMAC em claro. |
| `nfe_webhook_atualizar` | Escrita | Não | `all` | Atualiza configuração de um endpoint de webhook fiscal NF-e (suporta confirmManagedChange e expectedConfigGeneration). |
| `nfe_webhook_remover` | Escrita | Não | `all` | Remove um endpoint de webhook fiscal NF-e (exige expectedConfigGeneration e, se gerenciado, confirmManagedDelete). |
| `nfe_webhook_rotacionar_secret` | Escrita | Não | `all` | Rotaciona o segredo HMAC de um endpoint de webhook fiscal NF-e com fencing (expectedGeneration) e idempotência (rotationId). |
| `nfe_webhook_testar` | Escrita | Não | `all` | Enfileira evento de teste (nfe.webhook.teste) para o endpoint e retorna o ULID idEntrega. |
| `nfe_webhook_entregas_listar` | Leitura | Não | `all` | Lista as entregas de um endpoint de webhook NF-e ou retorna o resumo agregado por status (quando agregado=true). |
| `nfe_webhook_entrega_tentativas` | Leitura | Não | `all` | Lista a trilha de auditoria das tentativas de uma entrega específica (idEntrega ULID) de um webhook NF-e. |
| `nfe_webhook_entrega_reenviar` | Escrita | Não | `all` | Solicita o reenvio manual de uma entrega (idEntrega ULID) de um webhook NF-e. |
| `beneficiario_webhook_listar` | Leitura | Sim | `all` | Lista os webhooks ativos/cadastrados de um beneficiário pelo UUID do beneficiário. |
| `beneficiario_webhook_criar` | Escrita | Sim | `all` | Cadastra um webhook para o beneficiário e retorna o secret (whsec_...). |
| `beneficiario_webhook_obter` | Leitura | Sim | `all` | Obtém detalhes de um webhook específico de um beneficiário. |
| `beneficiario_webhook_atualizar` | Escrita | Sim | `all` | Atualiza descrição, URL, eventos ou status ativo de um webhook do beneficiário. |
| `beneficiario_webhook_remover` | Escrita | Sim | `all` | Remove um webhook do beneficiário e descarta entregas pendentes. |
| `beneficiario_webhook_rotacionar_secret` | Escrita | Sim | `all` | Rotaciona o segredo HMAC de um webhook do beneficiário. |
| `beneficiario_webhook_testar` | Escrita | Sim | `all` | Enfileira uma entrega de teste (webhook.teste) para o webhook do beneficiário. |
| `beneficiario_webhook_entregas_listar` | Leitura | Sim | `all` | Lista entregas de um webhook do beneficiário com paginação por cursor. |
| `beneficiario_webhook_entrega_reenviar` | Escrita | Sim | `all` | Reenvia uma entrega FALHADO de um webhook do beneficiário. |
| `dashboard_resumo_geral` | Leitura | Não | `all` | Retorna indicadores consolidados do Dashboard do tenant. |
| `dashboard_resumo_boletos` | Leitura | Não | `all` | Retorna métricas detalhadas de boletos do Dashboard. |
| `dashboard_ranking_contas` | Leitura | Não | `all` | Retorna o ranking das 5 contas que mais emitiram boletos no período (padrão 7 dias; 0 = histórico completo). |
| `monitoramento_fila_pdf_metricas` | Leitura | Não | `all` | Retorna métricas em tempo real da fila Bull/Redis de geração de PDFs de boletos (jobs aguardando, ativos, concluídos, falhados, throughput, locks e saúde). |
| `monitoramento_fila_pdf_historico` | Leitura | Não | `all` | Retorna a série temporal de métricas da fila de geração de PDFs nos últimos N minutos (padrão 5 minutos). |
| `monitoramento_fila_pdf_saude` | Leitura | Não | `all` | Verifica o status de saúde (healthy, degraded, critical), uptime e alertas da fila de geração de PDFs. |
| `monitoramento_fila_pdf_resumo` | Leitura | Não | `all` | Retorna um resumo executivo da fila de geração de PDFs com throughput atual, taxa de erro, uso de concorrência e recomendações operacionais. |
| `parametros_formulario_conta_obter` | Leitura | Não | `all` | Retorna os parâmetros, campos exigidos e opções auxiliares (juros, multa, desconto, instrução, protesto, espécie) para cadastro de conta em um banco específico. |
| `beneficiario_webhook_eventos_catalogo` | Leitura | Sim | `all` | Retorna o catálogo oficial de eventos assináveis por família (boleto, pix, nfe, nfse), curingas e disponibilidade atual. |

## 6. Domínio `tokens_usuarios` (Usuários, Tokens de API, Subusuários e Tokens `lbt_...`) (23 tools)

| Tool (`name`) | Modo | Token `lbt_...` | Acesso | Descrição |
| :--- | :---: | :---: | :---: | :--- |
| `usuario_me` | Leitura | Não | `all` | Retorna o perfil do usuário autenticado, incluindo seus identificadores e as flags integrador e filho. |
| `usuario_escopo_listar` | Leitura | Não | `all` | Lista o próprio usuário e, se for integrador, seus usuários-filho paginados (busca por nome, email, uuid ou cprf). |
| `usuario_obter` | Leitura | Não | `all` | Obtém detalhes do próprio usuário ou de um usuário-filho pelo UUID. |
| `usuario_atualizar_nome` | Escrita | Não | `all` | Atualiza o nome do próprio usuário autenticado. |
| `token_listar` | Leitura | Não | `sem_filho` | Lista os tokens de acesso à API do usuário principal (restrito por SemFilhoGuard). |
| `token_obter` | Leitura | Não | `sem_filho` | Busca dados de um token de acesso à API pelo seu UUID. |
| `token_criar` | Escrita | Não | `sem_filho` | Cria um novo token de acesso à API para o usuário principal. |
| `token_atualizar` | Escrita | Não | `sem_filho` | Altera o nome descritivo de um token de acesso à API pelo UUID. |
| `token_rotacionar` | Escrita | Não | `sem_filho` | Regenera o valor secreto de um token de acesso à API pelo UUID. |
| `token_excluir` | Escrita | Não | `sem_filho` | Revoga e exclui um token de acesso à API pelo UUID. |
| `usuario_filho_listar` | Leitura | Não | `integrador` | Lista os usuários-filho do integrador com paginação e filtro textual (restrito a integrador). |
| `usuario_filho_obter` | Leitura | Não | `integrador` | Obtém detalhes de um usuário-filho e os metadados de seus tokens (sem o segredo). |
| `usuario_filho_criar` | Escrita | Não | `integrador` | Cria um novo usuário-filho vinculado ao integrador e retorna seu token principal em claro. |
| `usuario_filho_token_criar` | Escrita | Não | `integrador` | Gera um token de API adicional para um usuário-filho e retorna o valor em claro. |
| `usuario_filho_token_revogar` | Escrita | Não | `integrador` | Revoga um token específico pertencente a um usuário-filho. |
| `usuario_filho_desativar` | Escrita | Não | `integrador` | Desativa um usuário-filho e revoga todos os seus tokens de API. |
| `beneficiario_token_listar` | Leitura | Não | `integrador` | Lista os tokens de API vinculados a um beneficiário via promoção de usuário-filho (IntegradorGuard). |
| `beneficiario_token_criar` | Escrita | Não | `integrador` | Gera um token de API para o beneficiário, promovendo-o a tenant próprio se necessário (IntegradorGuard). |
| `beneficiario_token_revogar` | Escrita | Não | `integrador` | Revoga um token de API de um beneficiário (IntegradorGuard). |
| `beneficiario_api_token_listar` | Leitura | Não | `sem_filho` | Lista os tokens ativos de API escopados diretamente a um beneficiário (lbt_...). |
| `beneficiario_api_token_criar` | Escrita | Não | `sem_filho` | Gera um token de API restrito ao beneficiário (lbt_...) para boleto, PIX, NF-e e NFS-e. |
| `beneficiario_api_token_revogar` | Escrita | Não | `sem_filho` | Revoga um token de API escopado (lbt_...) de um beneficiário. |
| `beneficiario_api_token_revelar` | Leitura | Não | `sem_filho` | Devolve o valor em claro (lbt_...) de um token já criado com cópia recuperável (copiavel: true). |

