# Catálogo de consultas do Looming MCP

O perfil `restricted_read` aprova as 32 ferramentas abaixo. Consulte `tools/list` na sessão para obter os nomes disponíveis e o `inputSchema` de cada ferramenta. Os filtros de domínio e os serviços habilitados no ambiente podem reduzir essa lista.

| Domínio | Consulta | Ferramentas |
| --- | --- | --- |
| `cobrancas` | Boletos | `boleto_listar`, `boleto_obter` |
| `cobrancas` | Cobranças, eventos de webhook e contratos Pix | `pix_listar`, `pix_webhooks_listar`, `pix_contrato_listar` |
| `cadastros` | Beneficiário e contas vinculadas | `beneficiario_listar`, `beneficiario_obter`, `conta_listar`, `conta_obter` |
| `cadastros` | Bancos e localidades | `banco_listar`, `municipio_listar`, `uf_listar`, `pais_listar` |
| `fiscal` | Emitentes NF-e | `nfe_emitente_listar`, `nfe_emitente_obter`, `nfe_beneficiario_emitentes_listar` |
| `fiscal` | Metadados de certificados e séries NF-e | `nfe_certificado_listar`, `nfe_serie_listar` |
| `fiscal` | Nota, eventos, inutilização e endpoints por UF | `nfe_nota_obter`, `nfe_nota_eventos_listar`, `nfe_inutilizacao_obter`, `nfe_endpoints_uf_listar` |
| `fiscal` | Configuração do emitente, séries, serviços fiscais e tabelas da reforma tributária NFS-e | `nfse_emitente_config_obter`, `nfse_serie_listar`, `nfse_servicos_fiscais_listar`, `nfse_tabelas_rtc_consultar` |
| `fiscal` | Notas e eventos NFS-e | `nfse_nota_listar`, `nfse_nota_obter`, `nfse_nota_eventos_listar` |
| `webhooks_dashboard` | Webhooks do beneficiário e catálogo de eventos | `beneficiario_webhook_listar`, `beneficiario_webhook_obter`, `beneficiario_webhook_eventos_catalogo` |

Nas listagens paginadas de boletos, Pix, contratos Pix, beneficiários, contas, municípios e NFS-e, use `limit` entre 1 e 50. O perfil restrito omite dados completos do boleto. Para `boleto_listar` e `conta_listar`, deixe `columns` de fora. Para `conta_listar`, omita também `relations`.
