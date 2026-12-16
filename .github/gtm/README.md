# GTM e GA4 da Revo

Contêiner do Google Tag Manager: **GTM-WFPHQZKJ**, instalado em todas as páginas por
`_includes/gtm-head.html` e `_includes/gtm-body.html` (o workflow "Checar Google Tag Manager" confere).

GA4: conta **Revo**, propriedade **Revo - site** (570393198), fluxo da web revofit.app, ID de medição **G-NH1E6DGW4L**.
Retenção de 14 meses, `generate_lead` como evento principal e dimensões personalizadas para form_id, origem, modo,
formato e profissao.

No GTM, a configuração foi publicada na versão 2 do contêiner (pasta "GA4"). `revo-ga4.json` é a mesma configuração
em formato de importação, para recriar o contêiner se precisar: Administrador > Importar contêiner > Mesclar.

| Evento no dataLayer (site) | Evento no GA4 | Parâmetros |
|---|---|---|
| página carregada | `page_view` (Google tag) | |
| `lead_form` | `generate_lead` (marcar como evento principal) | form_id, modo, profissao |
| `popup_lancamento` | `abriu_lista_espera` | modo, origem (menu, rodape, link_direto ou id da seção) |
| `conteudo_play` | `video_start` | video_provider, video_url, video_title, formato |
| `pagina_404` | `pagina_404` (**ainda não criado no GTM**) | url_404, referrer_404 |

Evento novo: o site faz `dataLayer.push({ event: 'nome', ... })` e no GTM entram um acionador
"Evento personalizado" com esse nome e uma tag "Evento do Google Analytics: GA4".
