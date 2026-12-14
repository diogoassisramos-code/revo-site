/**
 * Revo: leads do site -> planilhas do Google.
 *
 * Grava uma linha por envio, na planilha do formulário (campo "formulario" enviado pelo site):
 *  - lancamento: popup da lista de espera (antes, "Inscrever no lançamento") do hero da home (assets/site.js)
 *      -> planilha "Leads pré lista", aba "Página1"
 *  - ebook: formulário da página /ebook (ebook.html)
 *      -> planilha "[LEADS] - EBOOK", aba "Página1"
 *  - qualquer outro (listas de espera das funcionalidades, agendar implantação, sugestão de integração,
 *    _includes/pg/form.html): também na "Leads pré lista"; a coluna "Formulário" diz qual é e "Página" de onde veio.
 *
 * O site usa a URL do script da "Leads pré lista" para os dois formulários (_config.yml), então basta este script
 * estar implantado com "Quem pode acessar: Qualquer pessoa".
 * As planilhas são abertas pelo ID (FORMULARIOS, abaixo); a conta que implanta precisa poder editar as duas.
 *
 * Como instalar (uma vez):
 *  1. Abra a planilha "Leads pré lista" > Extensões > Apps Script.
 *  2. Apague o que estiver no editor, cole este arquivo inteiro e salve.
 *  3. Implantar > Nova implantação > engrenagem "Selecionar tipo" > App da Web.
 *       Executar como: Eu
 *       Quem pode acessar: Qualquer pessoa
 *     Clique em Implantar e autorize com a sua conta Google (pede acesso às planilhas). O aviso "o Google não verificou este app"
 *     é normal em script próprio: Avançado > Acessar (não seguro) > Permitir.
 *  4. Copie a URL do App da Web (termina em /exec) e cole em planilha_url no _config.yml.
 *  5. Teste: abra a URL no navegador; deve aparecer {"ok":true}. Depois faça um envio pelo site.
 *
 * Mudou este código? Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar.
 * A URL continua a mesma.
 *
 * O cabeçalho (linha 1) de cada aba é criado no primeiro envio. Pode reordenar as colunas na planilha;
 * só não renomeie os títulos, porque é por eles que o script sabe onde gravar cada campo.
 */

const UTM = [
  ['utm_source', 'utm_source'],
  ['utm_medium', 'utm_medium'],
  ['utm_campaign', 'utm_campaign'],
  ['utm_content', 'utm_content'],
  ['utm_term', 'utm_term'],
  ['Página', 'pagina'],
];

// formulário -> planilha (ID na URL do Google Sheets), aba e colunas
// colunas: [título da coluna na planilha, nome do campo enviado pelo site]
const FORMULARIOS = {
  lancamento: {
    planilha: '1If_zPbfl0csS2lXn4fpEYwKoFosAb7GPKqNxj6sLicI', // Leads pré lista
    aba: 'Página1', // se não existir, usa a primeira aba da planilha
    colunas: [
      ['Data', '_data'],
      ['Nome', 'nome'],
      ['Principal rede social', 'rede_social'],
      ['E-mail', 'email'],
      ['WhatsApp', 'whatsapp'],
      ['Nº de alunos/clientes', 'alunos'],
      ...UTM,
      // listas de espera das páginas de funcionalidade e outros formulários do site
      ['Formulário', 'formulario'],
      ['Profissão', 'profissao'],
      ['Especialidade', 'especialidade'],
      ['Plataforma atual', 'plataforma'],
      ['Ferramenta', 'ferramenta'],
    ],
  },
  ebook: {
    planilha: '1_frMQFrdRzTL8xLVTTXSyynDQcwFFg20jbvAd1oxuMk', // [LEADS] - EBOOK
    aba: 'Página1', // se não existir, usa a primeira aba da planilha
    colunas: [
      ['Data', '_data'],
      ['Nome', 'nome'],
      ['E-mail', 'email'],
      ['WhatsApp', 'whatsapp'],
      ['Tipo da operação', 'profissao'],
      ...UTM,
    ],
  },
};

// Responde {"ok":true} só depois de gravar a linha; o site mostra sucesso apenas com essa resposta.
function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p._site) return resposta_({ ok: true }); // campo escondido preenchido: robô
    if (!p.email && !p.whatsapp) return resposta_({ ok: false, erro: 'vazio' });
    gravar_(p);
    return resposta_({ ok: true });
  } catch (err) {
    return resposta_({ ok: false, erro: String(err) });
  }
}

function gravar_(p) {
  const form = FORMULARIOS[p.formulario] || FORMULARIOS.lancamento;
  const COLUNAS = form.colunas;

  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // duas inscrições ao mesmo tempo não se sobrescrevem
  try {
    const sh = aba_(form.planilha, form.aba);
    let cab = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    if (!cab.some(Boolean)) {
      cab = COLUNAS.map((c) => c[0]);
      sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    COLUNAS.forEach(([titulo]) => { // coluna nova no código entra no fim do cabeçalho
      if (cab.indexOf(titulo) < 0) {
        cab.push(titulo);
        sh.getRange(1, cab.length).setValue(titulo).setFontWeight('bold');
      }
    });

    const campoDe = Object.fromEntries(COLUNAS);
    const linha = cab.map((titulo) => {
      const campo = campoDe[titulo];
      if (!campo) return '';
      return campo === '_data' ? new Date() : texto_(p[campo]);
    });
    sh.appendRow(linha);
  } finally {
    lock.releaseLock();
  }
}

// abrir a URL do App da Web no navegador mostra {"ok":true}: serve para testar a implantação
function doGet() {
  return resposta_({ ok: true });
}

function aba_(id, nome) {
  const ss = SpreadsheetApp.openById(id);
  return ss.getSheetByName(nome) || ss.getSheets()[0];
}

// texto puro: limita o tamanho e impede que vire fórmula (=, +, -, @ no começo)
function texto_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
