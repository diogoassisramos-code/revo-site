# GTM e GA4 da Revo

Contêiner do Google Tag Manager: **GTM-WFPHQZKJ**, instalado em todas as páginas por
`_includes/gtm-head.html` e `_includes/gtm-body.html` (o workflow "Checar Google Tag Manager" confere).

`revo-ga4.json` é a configuração do GA4 para importar no GTM:
Administrador > Importar contêiner > escolher o arquivo > espaço de trabalho existente > Mesclar.
Depois troque o valor da variável **GA4 - ID de medição** (G-XXXXXXXXXX) pelo ID do fluxo da web do GA4 e publique.

| Evento no dataLayer (site) | Evento no GA4 | Parâmetros |
|---|---|---|
| página carregada | `page_view` (Google tag) | |
| `lead_form` | `generate_lead` (marcar como evento principal) | form_id, modo, profissao |
| `popup_lancamento` | `abriu_lista_espera` | modo, origem (menu, rodape, link_direto ou id da seção) |
| `conteudo_play` | `video_start` | video_provider, video_url, video_title, formato |

Evento novo: o site faz `dataLayer.push({ event: 'nome', ... })` e no GTM entram um acionador
"Evento personalizado" com esse nome e uma tag "Evento do Google Analytics: GA4".
