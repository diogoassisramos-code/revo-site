# Revo: site

Site da Revo (revofit.app), publicado pelo GitHub Pages a partir da branch `main`.

- `index.html`: landing page (HTML estático).
- `funcionalidades.html`, `app-do-aluno/`, `painel-do-consultor/`, `para/`, `integracoes.html`, `implantacao.html`: páginas de funcionalidades e LPs por profissão (ver abaixo).
- `blog/`: página inicial do blog e páginas de categoria.
- `_posts/`: artigos do blog, em Markdown.
- `assets/site.css` e `assets/site.js`: visual e comportamento de todas as páginas (LP, blog e funcionalidades). `assets/blog.css`: só o que é do blog.
- `_includes/nav.html` e `_includes/footer*.html`: menu e rodapé, iguais em todas as páginas.
- `_config.yml`: título, categorias, links do app (`cta_url`, `login_url`), formulários e revisão dos itens `[confirmar]`.

## Mockups (home e páginas de funcionalidades)

Os mockups do painel e do app são as telas reais do Figma "Revo - Screen", refeitas em HTML/CSS no tamanho do Figma (painel com 1440px de largura, app 440×956) e reduzidas para caber na página.

- **Home** (seção "Pro consultor" do `index.html`): animação da montagem do plano, com as telas da página **Versão revisada pelo Fable** do Figma ("08 · Montagem do plano": `F03 · Plano · Treino` e `F06 · Plano · Revisar e enviar`) e o app `Seu programa · workout-detail · iOS`. Ver "Animação da montagem do plano" abaixo.
- **Páginas de funcionalidades e LPs**: cada página usa o mockup indicado em `_data/paginas.yml` (`mockup:`), que é um arquivo em `_includes/mock/`. As telas vêm das páginas "DESKTOP - CONSULTOR" e "MOBILE - USUÁRIO" (V3 iOS claro) do Figma. Anamnese, Equipe multidisciplinar, Médicos, Marca própria, Integrações e Implantação não têm tela no Figma e foram montadas com os mesmos componentes.
- **Peças comuns** ficam em `_includes/mock/painel/` (barra do navegador, menu lateral com `on=`, topo, Resumo) e `_includes/mock/app/` (status bar, barra de abas com `on=`, indicador, tela Hoje). Mudou o menu ou a barra de abas no Figma, muda num lugar só.
- **Estilo**: classes `.dk-*` (painel) e `.ios-*` (app) no `assets/site.css`, mais uma seção por tela (marcadores `/* [mock: nome] */`).
- **Escala**: feita pelo `assets/site.js` (`.ux-fit` com `--w`/`--h` para o painel; `[data-fit]` para o app e a home).
- **Ícones, logo e ilustrações**: exportados do Figma para `assets/mockups/painel/` e `assets/mockups/app/` (um subdiretório por tela).
- **Imagens do menu** (360×216, mostradas em 120×72): no "Para você", `assets/tela-alunos-menu.jpg` e `assets/tela-cobranca-menu.jpg` são recortes dos mockups `alunos` e `cobranca`; no "Para o aluno", `assets/foto-app-menu.jpg` é um recorte da `foto-app.jpg`. Mudou o mockup, refaça o recorte no mesmo tamanho.

## Animação da montagem do plano (home, seção "Pro consultor")

O consultor monta o Treino A da Ana Paula no painel (adiciona Puxada frontal, Remada curvada e Desenvolvimento militar pela biblioteca e muda o descanso do supino de 60 para 90 s), vai para "Revisar e enviar" e envia. O celular ao lado recebe a notificação "Seu plano foi atualizado" e abre o treino, com os exercícios novos marcados. O ciclo dura uns 20 s e recomeça. Acima do palco, as etapas (01 Você monta o treino, 02 Revisa e envia, 03 O aluno recebe na hora) acompanham o roteiro, com o botão de pausa.

- **Telas**: `_includes/mock/painel/plano.html` (painel "Plano do aluno", F03 e F06 no mesmo lugar), `_includes/mock/app/programa.html` (tela do treino no app) e `_includes/mock/app/notificacao.html` (banner). A tela Hoje é a de sempre (`mock/app/hoje.html`), com `nome`, `iniciais` e `treino` da Ana Paula. Ícones do Figma em `assets/mockups/painel/plano/` e `assets/mockups/app/programa/`.
- **Estilo**: bloco "ANIMAÇÃO DA MONTAGEM DO PLANO" do `assets/site.css` (classes `.pl-*` do painel, `.ios-pg-*` e `.ios-not` do app, `.mp-*` do palco). O palco tem 1710×1092 px do Figma (painel de 1440 + celular) e é reduzido pelo `[data-fit]`.
- **Roteiro**: bloco "animação da montagem do plano" do `assets/site.js`. Os tempos ficam nas chamadas `at(ms, ...)`; os textos que mudam (contagem de exercícios, rascunho, descanso) estão nas funções `reset` e `roteiroPainel`.
- **Comportamento**: só roda com a seção na tela (pausa fora dela e com a aba escondida). No celular (até 760px) o painel some e roda só a parte do aluno. Com "reduzir movimento" ligado no sistema, ou sem JavaScript, fica o estado final: treino montado e o celular no treino.

## Conteúdo gratuito (home, seção "Conteúdo")

Aulas completas e dicas curtas do canal da Revo no YouTube ([@revofitapp](https://www.youtube.com/@revofitapp)), entre Funcionalidades e Preços, com os botões "Inscrever no canal" e "Baixar o ebook grátis" (`/ebook/`).

- **Vídeos**: `_data/conteudo.yml`. Cada vídeo é o ID do link (o que vem depois de `watch?v=` ou `/shorts/`), o título e, nas aulas, o tema. A primeira aula abre no player; as outras ficam na lista ao lado e tocam no player quando clicadas. A capa vem do próprio YouTube.
- **Desempenho e privacidade**: até o clique a página só carrega a capa; o player (`youtube-nocookie.com`) entra no lugar dela no clique. Sem JavaScript, os links abrem o vídeo no YouTube.
- **GTM**: cada play dispara `conteudo_play` (com `video_id` e `formato`: `aula` ou `short`).

## Lançamento (contador e popup de inscrição na home)

O hero da home mostra um contador até o lançamento e o botão "Inscrever no lançamento", que abre um popup com nome, principal rede social, e-mail, WhatsApp e nº de alunos/clientes. O popup também abre direto pelo link `revofit.app/#lancamento` (bio, anúncio, WhatsApp).

- **Tudo no `_config.yml`, bloco `lancamento:`**: data e hora (`data`), texto da data (`quando`), nome na agenda (`titulo`) e `ativo` (`false` tira contador e popup e volta o hero ao normal).
- **Planilha**: as inscrições vão para a planilha "Leads pré lista" (aba Página1) por um Apps Script. O código e o passo a passo estão em `.github/scripts/lancamento-planilha.gs`: cole na planilha (Extensões > Apps Script), implante como App da Web e coloque a URL (termina em `/exec`) em `planilha_url` no `_config.yml`. Cada linha leva data, os 5 campos, UTMs da visita e a página. A mensagem de sucesso só aparece quando o Apps Script confirma que gravou a linha; sem a URL ou com falha, o popup mostra erro e pede para tentar de novo.
- **GTM**: abrir o popup dispara `popup_lancamento`; enviar dispara `lead_form` com `form_id: lancamento` (os dois com `modo`: `lista_espera` ou `lancamento`).
- **Lista de espera** (`lista_espera: true` no bloco `lancamento:`): o lançamento já passou, então o hero mostra "Lista de espera aberta" e o botão "Entrar na lista de espera", e o popup vira o da lista (sem data e sem "Adicionar à agenda"; no sucesso, botão para baixar o ebook). Como o cadastro do app ainda não existe, os links da home para `/cadastro` ("Começar grátis", "Assinar", lojas) abrem o popup, o "Entrar" e o "Já tenho conta" somem e o `cadastro.html` manda quem chega em `/cadastro` para `/#lista-de-espera` (com os UTMs). O popup abre também por `revofit.app/#lista-de-espera`. Quando o cadastro abrir: `lista_espera: false` e apague o `cadastro.html`.
- **Arquivos**: `_includes/lancamento/contador.html` e `popup.html`; estilos e comportamento no `assets/site.css` e `assets/site.js` (blocos "lançamento").
- **Hero da lista de espera**: com `lista_espera: true`, o selo "Lista de espera aberta" fica no topo do hero e, no lugar do botão, entra o campo de e-mail "Entre na lista de espera" (com o bônus do ebook). O e-mail digitado abre o popup já preenchido, com o cursor no nome; vazio também abre. O `popup_lancamento` vindo daí leva `origem: hero_email`.

## Hero com foto (home)

Fundo do hero: foto de céu azul em ângulo baixo gerada no Higgsfield (coach sorrindo para o celular), em `assets/hero-ceu-1024.webp`, `-1536.webp`, `-2048.webp` e `hero-ceu-1536.jpg` (fallback). No desktop a foto fica à direita e o céu continua à esquerda pelo degradê do `.hero.ceu` (cores tiradas da borda da foto); até 999px ela desce para baixo do texto. Trocou a foto: gere os 4 arquivos com o mesmo nome (4:3) e confira as cores do degradê no bloco "hero com foto de céu" do `assets/site.css`.

## Fontes e velocidade

Geist e Geist Mono ficam no próprio site (`assets/fonts/`, licença SIL OFL), com o `@font-face` no topo do `assets/site.css` e o preload em `_includes/fontes.html` (usado pela home, ebook e layouts). Antes vinham do Google Fonts, que travava a primeira pintura das páginas em ~0,8 s no celular.

O topo das páginas (hero da home e das páginas de funcionalidade/LPs) entra com animação só de CSS, sem esperar o `site.js`. Com a animação por JavaScript, o título só aparecia depois do GTM, e o LCP no celular chegava a 6 s nas páginas de funcionalidade (agora ~2,7 s). Elemento novo no hero: pode usar `reveal` normalmente.

## Página 404

`404.html` (GitHub Pages e Firebase servem para qualquer endereço que não existe): menu, rodapé, links para o início, blog, lista de espera e os hubs. No GA4 o page_view sai com o título "Página não encontrada | Revo", e o site manda `pagina_404` para o dataLayer com `url_404` (endereço que quebrou) e `referrer_404` (de onde veio).

## Ebook (`/ebook/`)

LP do ebook "A consultoria online que fatura todo mês" (`ebook.html`), para anúncio e bio. O formulário (nome, e-mail, WhatsApp, tipo da operação) grava na planilha **[LEADS] - EBOOK** pelo mesmo código de Apps Script, implantado com a URL em `ebook_planilha_url` (os IDs das duas planilhas ficam no topo do script). O botão "Baixar o ebook (PDF)" só aparece quando o Apps Script confirma que gravou.

- **Qual script grava**: o script da planilha do ebook está com acesso restrito (responde 403 a quem não está logado), então `ebook_planilha_url` aponta para o mesmo script da "Leads pré lista", que grava pelo campo `formulario` (`ebook` vai para a [LEADS] - EBOOK). O formulário tenta `ebook_planilha_url` e, se falhar, `planilha_url`. Para usar de novo o script do ebook, reimplante com "Quem pode acessar: Qualquer pessoa" e volte a URL dele.

- PDF e capa: `assets/ebook/`. Ebook novo: troque o PDF (mesmo nome) e gere a capa de novo (`pdftoppm -f 1 -l 1 -jpeg -scale-to-x 720 -scale-to-y -1 arquivo.pdf capa`).
- O `robots.txt` bloqueia `/assets/ebook/` para o PDF não aparecer no Google sem passar pelo formulário.
- GTM: `ebook_lead` (com `profissao`) e `lead_form` com `form_id: ebook`.

## Publicar um artigo

1. Copie `_modelo-artigo.md` para `_posts/AAAA-MM-DD-palavra-chave.md`.
2. Preencha título, descrição e categoria, e escreva o texto.
3. Faça commit na `main`. Data de hoje ou passada: no ar em ~1 min. Data futura: entra sozinho no dia (workflow `publicar-agendados`).
4. **Leitor é o profissional** (personal, nutricionista, coach), não o aluno. Tema de aluno final (ex.: "Whey engorda?") ganha o ângulo profissional sem perder a palavra-chave: título com a palavra-chave no começo e o ângulo depois (ex.: "Whey engorda? O que explicar ao seu aluno"), parágrafo de abertura **Para quem atende alunos e pacientes:**, e a seção `## Como usar com seus alunos e pacientes` antes do `## Resumo` (anamnese, check-in, quem orienta o quê, quando encaminhar). Personal não prescreve dieta nem suplemento; nutricionista não prescreve treino. Modelo: `_posts/2026-12-20-cardapio-para-emagrecer.md`.

SEO automático: título/descrição/Open Graph/dados estruturados (jekyll-seo-tag), `sitemap.xml` e feed em `/blog/feed.xml`.

- **Páginas de produto no fim do artigo**: o bloco "Como a Revo ajuda nisso" (entre o texto e o "Começar grátis") linka 2 páginas de produto conforme a categoria do artigo, definidas em `_data/blog_produtos.yml` (ids de `_data/paginas.yml`). Para trocar num artigo: `produtos: [id, id]` no front matter. O "Começar grátis" do fim do artigo também linka o ebook (`/ebook/`).
- **Imagem de compartilhamento**: toda página sem `image:` no front matter usa `/assets/og-revo.png` (padrão no `_config.yml`, bloco `defaults`).

Obs.: o GitHub pausa workflows agendados em repositórios sem commits por 60 dias. O próprio workflow `publicar-agendados` se reativa todo dia para evitar isso. Se algum artigo agendado não entrar no ar, rode o workflow manualmente em Actions > Publicar artigos agendados > Run workflow.

## Google Tag Manager

O GTM está em **todas** as páginas: LP, home do blog, categorias e todos os artigos (inclusive os agendados e os que ainda vão ser criados).

- O ID do contêiner fica em um lugar só: `gtm_id` no `_config.yml`. Para trocar, mude ali.
- O código vem de `_includes/gtm-head.html` (no `<head>`) e `_includes/gtm-body.html` (logo após o `<body>`), chamados pelo `_layouts/default.html` (blog), pelo `_layouts/pagina.html` (páginas de funcionalidade e LPs) e pelo `index.html`.
- Artigos novos em `_posts/` já usam esse layout automaticamente; não precisa fazer nada.
- Página nova fora do blog: use `layout: default` no front matter. Se for um HTML próprio (como o `index.html`), coloque `---` / `---` no topo e as linhas `{% include gtm-head.html %}` logo após `<head>` e `{% include gtm-body.html %}` logo após `<body>`.
- Rede de segurança: o workflow `checar-gtm` gera o site a cada push e fica vermelho se alguma página estiver sem GTM, listando qual.
- Domínios: o GTM só carrega nos domínios de `gtm_dominios` no `_config.yml` (as cópias do Firebase e o localhost ficam fora do GA4). Para testar o GTM localmente, inclua `localhost` ali só no seu build.
- Aviso de cookies e consentimento (LGPD, Consent Mode v2): `_includes/cookies.html`, incluído antes do `</body>` da home, do ebook, do convite e dos layouts `default` e `pagina`. Página nova com HTML próprio: inclua `{% include cookies.html %}` antes do `</body>`. Medição liga por padrão (legítimo interesse) e "Recusar" desliga; publicidade só com "Aceitar". "Preferências de cookies" no rodapé reabre o aviso. Detalhes e o passo a passo do GTM em `.github/gtm/README.md`.
- Erro de lead: quando a planilha não grava (popup, ebook, formulários das páginas), o site manda `lead_form_erro` com `form_id` e `motivo`.
- Valor do lead: `lead_valor` no `_config.yml` (em reais) vai como `value` no `generate_lead`.
- Links com UTM: o certo é o UTM antes do `#` (`revofit.app/?utm_source=ig#lista-de-espera`). Se vier depois (`revofit.app/#lista-de-espera?utm_source=ig`), um script no topo do `_includes/gtm-head.html` move o UTM para antes do `#` antes do GTM rodar, para o GA4, o popup e a planilha de leads lerem a origem.

## Calendário editorial

Os 451 artigos estão no ar. Os 340 que estavam agendados (até 5/6/2027) foram publicados em 17/12/2026, com horários entre 00:00 e 08:56 na ordem do calendário original. Artigo novo com data futura continua entrando sozinho no dia (workflow `publicar-agendados`); nesse caso, só linke artigos com data igual ou anterior à dele, para não gerar link quebrado antes da publicação.

Na home do blog (`blog/index.html`) aparecem o artigo mais recente e uma seção por categoria com os 6 últimos e o link para a página da categoria, que lista todos. O "Continue lendo" de cada artigo mostra os 3 seguintes da mesma categoria, em rodízio.

## Páginas de funcionalidades e LPs por profissão

São 24 páginas, com o texto do doc "Revo: arquitetura e textos das páginas de funcionalidades e LPs por profissão":

| Grupo | Páginas |
| --- | --- |
| Hub geral | `/funcionalidades/` |
| App do Aluno | `/app-do-aluno/` (hub), `treino-guiado/`, `dieta-e-refeicoes/`, `check-in/`, `evolucao/`, `plano-atualizado/` |
| Painel do Consultor | `/painel-do-consultor/` (hub), `gestao-de-alunos/`, `montagem-de-treino/`, `plano-alimentar/`, `check-ins/`, `cobranca-recorrente/`, `anamnese-e-avaliacao/`, `equipe-multidisciplinar/`, `marca-propria/` |
| Integrações e implantação | `/integracoes/`, `/implantacao/` |
| LPs por profissão | `/para/nutricionistas/`, `consultores/`, `medicos/`, `personal-trainers/`, `treinadores/`, `coach-de-fisiculturismo/` |

**Onde mexer no texto:** cada página é um arquivo `.html` com o texto no front matter (entre os `---`): `title` (sem o "| Revo", que o layout acrescenta), `description`, `h1`, `subtitulo`, `passos`, `detalhes`, `faq` etc. Os dois modelos de página ficam em `_layouts/funcionalidade.html` (Template A) e `_layouts/profissao.html` (Template B); os hubs, Integrações e Implantação têm o HTML no próprio arquivo.

**Menu, rodapé e cards:** saem de `_data/paginas.yml` (nome, link, ícone, resumo, status). Página nova entra ali e aparece no menu, no rodapé e nos cards de "relacionadas".

- `status: em-breve` (Equipe multidisciplinar, Marca própria) ou `acesso-antecipado` (Médicos): selo no menu e na página, e o botão vira lista de espera. Quando a funcionalidade estiver pronta, apague a linha `status`.

**Itens `[confirmar]` do doc:** estão no front matter com o campo `confirmar:` e **não aparecem no site** enquanto `mostrar_confirmar: false` no `_config.yml`.

- Para revisar tudo de uma vez (por exemplo, com o Thiago), mude para `true`: os itens aparecem com uma borda tracejada "a confirmar". Volte para `false` antes de publicar.
- Para publicar um item confirmado, apague a linha `confirmar:` dele. Se ele não vai existir, apague o item inteiro.
- Os itens `[roadmap]` entram com selo "em breve" (`em_breve: true`).

**Formulários** (lista de espera de Marca própria, Equipe e Médicos; Agendar implantação; "Falta alguma integração?"): com `form_action` vazio no `_config.yml`, gravam na planilha "Leads pré lista" pelo mesmo Apps Script do popup (`planilha_url`), com o nome do formulário e a página de origem. O script exige e-mail ou WhatsApp, por isso as listas sem e-mail pedem WhatsApp. Se a planilha falhar, o botão abre o e-mail do visitante já preenchido para `contato_email`, para o contato não se perder. Os campos Profissão, Especialidade, Plataforma atual e Ferramenta só ganham coluna depois que o código novo do `.github/scripts/lancamento-planilha.gs` for colado no script e implantado como nova versão. Para receber direto numa ferramenta (Formspree, RD Station, HubSpot...), cole a URL dela em `form_action`. Todo envio dispara o evento `lead_form` no dataLayer (com `form_id`), para medir no GTM.

**Dados que faltam no doc** (os blocos aparecem sozinhos quando preenchidos):

- `para/consultores.html`, `minutos_revo`: tempo médio por check-in com o Revo, medido nos coaches fundadores. Com ele, a calculadora mostra as horas que voltam.
- `implantacao.html`, `vagas_total` e `vagas_restantes`: N de vagas de coach fundador e o contador.

**Ícones:** são da [Tabler](https://tabler.io/icons) e o site carrega só os usados (`assets/tabler-subset.woff2`). Ícone novo precisa entrar no arquivo: rode `.github/scripts/gerar-icones.py` (as instruções estão no topo do script).


## Build local e Firebase Hosting

Use Ruby 3.3 com Bundler e Node.js 22. O build usa as dependências
do GitHub Pages e respeita as datas de publicação do blog.

```sh
bundle install
JEKYLL_ENV=production bundle exec jekyll build
bash .github/scripts/checar-gtm.sh _site
npx --yes firebase-tools@15.36.0 emulators:start --only hosting --project demo-revofit
```

O emulador serve o build em http://localhost:5000. Para publicar, autentique o
CLI e confirme que o site dedicado `revofit-site` existe no projeto Firebase
`fit-app-f97b8`. Se ainda não existir, crie-o uma vez com
`firebase hosting:sites:create revofit-site --project fit-app-f97b8`.

```sh
npx --yes firebase-tools@15.36.0 login --reauth
npx --yes firebase-tools@15.36.0 deploy --only hosting --project fit-app-f97b8
```

O deploy dedicado usa `https://revofit-site.web.app`. A associação do domínio
`revofit.app` é feita separadamente no console do Firebase e no DNS.
Enquanto o GitHub Pages servir o domínio, o workflow atual continua publicando
os artigos agendados. Para uma migração definitiva, programe também a
recompilação e o deploy diários no Firebase.

O workflow **Publicar no Firebase Hosting** roda em pushes na `main`, por
acionamento manual e diariamente para liberar os artigos agendados. Configure
as variáveis de Actions `FIREBASE_WIF_PROVIDER` (nome completo do provedor)
e `FIREBASE_DEPLOY_SERVICE_ACCOUNT` (e-mail da conta de serviço). No Google
Cloud, restrinja o provedor OIDC ao repositório `diogoassisramos-code/revo-site`
e à ref `refs/heads/main`. Autorize essa identidade a assumir a conta dedicada
com `roles/iam.workloadIdentityUser`. Para o deploy, conceda à conta
`roles/firebasehosting.admin` e `roles/serviceusage.serviceUsageConsumer`
no projeto `fit-app-f97b8`.
