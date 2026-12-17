# GTM e GA4 da Revo

Contêiner do Google Tag Manager: **GTM-WFPHQZKJ**, instalado em todas as páginas por
`_includes/gtm-head.html` e `_includes/gtm-body.html` (o workflow "Checar Google Tag Manager" confere).

GA4: conta **Revo**, propriedade **Revo - site** (570393198), fluxo da web revofit.app, ID de medição **G-NH1E6DGW4L**.
Retenção de 14 meses, `generate_lead` como evento principal e dimensões personalizadas para form_id, origem, modo,
formato e profissao.

No GTM, a configuração está publicada na versão 3 do contêiner (pasta "GA4"). `revo-ga4.json` é a mesma configuração
em formato de importação, para recriar o contêiner se precisar: Administrador > Importar contêiner > Mesclar.

| Evento no dataLayer (site) | Evento no GA4 | Parâmetros |
|---|---|---|
| página carregada | `page_view` (Google tag) | |
| `lead_form` | `generate_lead` (marcar como evento principal) | form_id, modo, profissao, value e currency (com `lead_valor` no `_config.yml`) |
| `popup_lancamento` | `abriu_lista_espera` | modo, origem (menu, rodape, link_direto ou id da seção) |
| `conteudo_play` | `video_start` | video_provider, video_url, video_title, formato |
| `pagina_404` | `pagina_404` | url_404, referrer_404 |
| `lead_form_erro` | `lead_form_erro` (lead que não gravou na planilha) | form_id, modo, motivo (timeout, rede, sem_resposta_valida ou erro do script), plano_b |
| `consentimento_cookies` | `consentimento_cookies` | consentimento (aceitou, recusou) |

Evento novo: o site faz `dataLayer.push({ event: 'nome', ... })` e no GTM entram um acionador
"Evento personalizado" com esse nome e uma tag "Evento do Google Analytics: GA4".

## Versão 3 (publicada em 17/12/2026): erro de lead, 404, consentimento e valor do lead

A versão 3 do contêiner tem as tags novas (`lead_form_erro`, `pagina_404`, `consentimento_cookies`) e o `value`/`currency`
no `generate_lead`. O `revo-ga4.json` tem a mesma configuração. Para recriar: Administrador > Importar contêiner > arquivo `revo-ga4.json` > espaço de trabalho atual >
**Mesclar** > "Substituir tags, acionadores e variáveis conflitantes" > Confirmar > Enviar > Publicar.

No GA4, as dimensões personalizadas (escopo Evento) já existem: `form_id`, `origem`, `modo`, `formato`, `profissao`,
`motivo`, `plano_b`, `url_404`, `referrer_404` e `consentimento`. Parâmetro novo precisa de dimensão para aparecer nos relatórios.

**Consentimento** (Consent Mode v2): o padrão é definido no site, antes do GTM (`_includes/gtm-head.html`), e o aviso
de cookies (`_includes/cookies.html`) atualiza. As tags do GA4 já respeitam `analytics_storage` sozinhas. Tag de
publicidade nova (Google Ads, Meta, TikTok): em Configurações avançadas > Configurações de consentimento, exija
`ad_storage` para ela só disparar com "Aceitar".

**Domínios**: o GTM só carrega nos domínios de `gtm_dominios` no `_config.yml` (revofit.app e www). As cópias do site no
Firebase e o localhost não mandam dados para o GA4.
