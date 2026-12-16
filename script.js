/* =========================================================
   UNFind — script.js (JavaScript puro, sem bibliotecas)

   Índice:
   1. Configuração e dados de demonstração
   2. Persistência (localStorage)
   3. Utilitários (texto, datas, DOM seguro)
   4. Estado e filtros
   5. Renderização (cartões e indicadores)
   6. Modais (cadastro e detalhes)
   7. Validação e cadastro
   8. Mensagens (toast) e menu mobile
   9. Inicialização
   ========================================================= */
(function () {
  'use strict';

  // Tema claro/escuro com preferência persistente.
  const botaoTema = document.getElementById('theme-toggle');
  if (botaoTema) {
    function atualizarBotaoTema() {
      const escuro = document.documentElement.dataset.theme === 'dark';
      botaoTema.textContent = escuro ? '☀️' : '🌙';
      botaoTema.setAttribute('aria-label', escuro ? 'Ativar modo claro' : 'Ativar modo escuro');
      botaoTema.setAttribute('aria-pressed', String(escuro));
      botaoTema.title = escuro ? 'Ativar modo claro' : 'Ativar modo escuro';
    }
    atualizarBotaoTema();
    botaoTema.addEventListener('click', function () {
      const proximo = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = proximo;
      try { localStorage.setItem('campusfind.tema', proximo); } catch (_) { /* armazenamento indisponível */ }
      atualizarBotaoTema();
    });
  }

  /* ---------- 1. CONFIGURAÇÃO E DADOS DE DEMONSTRAÇÃO ---------- */

  // Chave usada no localStorage. O sufixo "v1" permite mudar o formato no futuro.
  const STORAGE_KEY = 'campusfind.anuncios.v1';

  // Categorias: a chave é salva no anúncio; label e icon aparecem na tela.
  const CATEGORIAS = {
    eletronicos: { label: 'Eletrônicos', icon: '📱' },
    documentos: { label: 'Documentos', icon: '🪪' },
    materiais: { label: 'Materiais escolares', icon: '📚' },
    acessorios: { label: 'Acessórios', icon: '🎒' },
    roupas: { label: 'Roupas', icon: '🧥' },
    outros: { label: 'Outros', icon: '📦' }
  };

  const SITUACOES = { perdido: 'Perdido', encontrado: 'Encontrado' };

  // Gera a data (AAAA-MM-DD) de "n" dias atrás, para os exemplos ficarem sempre recentes.
  function diasAtras(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return paraISO(d);
  }

  // Anúncios fictícios (demo: true). Os e-mails usam o domínio reservado example.com.
  function criarDadosDemo() {
    const agora = Date.now();
    return [
      {
        id: 'demo-1', demo: true, nome: 'Mochila preta', categoria: 'acessorios', situacao: 'perdido',
        local: 'Biblioteca', data: diasAtras(1),
        descricao: 'Mochila preta com chaveiro vermelho. Dentro há um caderno de capa azul e um estojo.',
        contato: 'Exemplo Fictício', email: 'exemplo1@example.com', imagem: '', criadoEm: agora - 1000
      },
      {
        id: 'demo-2', demo: true, nome: 'Chave com chaveiro verde', categoria: 'outros', situacao: 'encontrado',
        local: 'Corredor do Bloco A', data: diasAtras(2),
        descricao: 'Chave prateada com chaveiro verde em formato de folha, encontrada no chão perto da escada.',
        contato: 'Exemplo Fictício', email: 'exemplo2@example.com', imagem: '', criadoEm: agora - 2000
      },
      {
        id: 'demo-3', demo: true, nome: 'Garrafa de água azul', categoria: 'outros', situacao: 'perdido',
        local: 'Sala 204', data: diasAtras(3),
        descricao: 'Garrafa térmica azul de 500 ml, com adesivo de gato na lateral. Esquecida após a aula.',
        contato: 'Exemplo Fictício', email: 'exemplo3@example.com', imagem: '', criadoEm: agora - 3000
      },
      {
        id: 'demo-4', demo: true, nome: 'Carteira marrom', categoria: 'acessorios', situacao: 'encontrado',
        local: 'Cantina', data: diasAtras(4),
        descricao: 'Carteira de couro marrom encontrada sobre uma mesa da cantina. Será entregue ao dono mediante descrição do conteúdo.',
        contato: 'Exemplo Fictício', email: 'exemplo4@example.com', imagem: '', criadoEm: agora - 4000
      },
      {
        id: 'demo-5', demo: true, nome: 'Fone de ouvido sem fio', categoria: 'eletronicos', situacao: 'encontrado',
        local: 'Laboratório de Informática', data: diasAtras(5),
        descricao: 'Fone de ouvido bluetooth branco, com estojo de carregamento, encontrado ao lado de um computador.',
        contato: 'Exemplo Fictício', email: 'exemplo5@example.com', imagem: '', criadoEm: agora - 5000
      }
    ];
  }

  /* ---------- 2. PERSISTÊNCIA (localStorage) ---------- */

  // Confere se um objeto lido do localStorage tem o formato esperado.
  function anuncioValido(a) {
    return Boolean(a) && typeof a === 'object' &&
      typeof a.id === 'string' &&
      typeof a.nome === 'string' &&
      Object.prototype.hasOwnProperty.call(CATEGORIAS, a.categoria) &&
      Object.prototype.hasOwnProperty.call(SITUACOES, a.situacao) &&
      typeof a.local === 'string' &&
      typeof a.data === 'string' &&
      typeof a.descricao === 'string' &&
      typeof a.contato === 'string' &&
      typeof a.email === 'string' &&
      typeof a.criadoEm === 'number';
  }

  // Lê os anúncios. Se não houver nada salvo (primeira visita) ou os dados
  // estiverem corrompidos, volta para os exemplos sem quebrar a página.
  function carregarAnuncios() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (bruto === null) return criarDadosDemo();
      const lista = JSON.parse(bruto);
      if (!Array.isArray(lista)) return criarDadosDemo();
      return lista.filter(anuncioValido); // descarta itens inválidos
    } catch (erro) {
      console.warn('UNFind: não foi possível ler o localStorage.', erro);
      return criarDadosDemo();
    }
  }

  // Salva a lista. Devolve true/false para a interface poder avisar se falhou.
  function salvarAnuncios(lista) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
      return true;
    } catch (erro) {
      console.warn('UNFind: não foi possível salvar no localStorage.', erro);
      return false;
    }
  }

  /* ---------- 3. UTILITÁRIOS ---------- */

  function pad(n) { return String(n).padStart(2, '0'); }

  // Date -> "AAAA-MM-DD" usando o fuso local (toISOString usaria UTC e poderia errar o dia).
  function paraISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  // "AAAA-MM-DD" -> "DD/MM/AAAA" sem passar por Date (evita problema de fuso).
  function formatarData(iso) {
    const partes = String(iso).split('-');
    return partes.length === 3 ? partes[2] + '/' + partes[1] + '/' + partes[0] : iso;
  }

  function formatarDataHora(ms) {
    const d = new Date(ms);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // Minúsculas e sem acentos: "Chave" , "chavé" e "CHAVE" ficam iguais na busca.
  function normalizar(texto) {
    return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  // Só aceita imagens http/https. Qualquer outra coisa (javascript:, data:, file:) é rejeitada.
  function urlImagemValida(texto) {
    try {
      const url = new URL(texto);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  function gerarId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  // Criação segura de elementos: usa textContent, nunca innerHTML com dados do usuário.
  function el(tag, opcoes, filhos) {
    const e = document.createElement(tag);
    const o = opcoes || {};
    if (o.className) e.className = o.className;
    if (o.text !== undefined) e.textContent = o.text;
    if (o.attrs) Object.keys(o.attrs).forEach(function (k) { e.setAttribute(k, o.attrs[k]); });
    (filhos || []).forEach(function (f) { if (f) e.appendChild(f); });
    return e;
  }

  const $ = function (seletor) { return document.querySelector(seletor); };

  /* ---------- 4. ESTADO E FILTROS ---------- */

  let anuncios = carregarAnuncios();

  const filtros = { texto: '', situacao: 'todos', categoria: 'todas' };

  // Combina texto + situação + categoria. Todos precisam ser verdadeiros (E lógico).
  function filtrarAnuncios() {
    const busca = normalizar(filtros.texto);
    return anuncios
      .filter(function (a) {
        const passaSituacao = filtros.situacao === 'todos' || a.situacao === filtros.situacao;
        const passaCategoria = filtros.categoria === 'todas' || a.categoria === filtros.categoria;
        const alvo = normalizar(a.nome + ' ' + a.descricao + ' ' + a.local);
        const passaTexto = busca === '' || alvo.indexOf(busca) !== -1;
        return passaSituacao && passaCategoria && passaTexto;
      })
      .sort(function (a, b) { return b.criadoEm - a.criadoEm; }); // mais recentes primeiro
  }

  /* ---------- 5. RENDERIZAÇÃO ---------- */

  const listaEl = $('#lista-objetos');
  const vazioEl = $('#estado-vazio');
  const infoEl = $('#resultado-info');

  function atualizarIndicadores() {
    const perdidos = anuncios.filter(function (a) { return a.situacao === 'perdido'; }).length;
    const encontrados = anuncios.length - perdidos;
    $('#stat-total').textContent = anuncios.length;
    $('#stat-perdidos').textContent = perdidos;
    $('#stat-encontrados').textContent = encontrados;
    // Aviso de transparência: os números incluem exemplos fictícios?
    $('#stats-note').hidden = !anuncios.some(function (a) { return a.demo; });
  }

  // Constrói o cartão de um anúncio.
  function criarCartao(a, destacar) {
    const cat = CATEGORIAS[a.categoria];

    const midia = el('div', { className: 'card-media' });
    if (a.imagem && urlImagemValida(a.imagem)) {
      const img = el('img', { attrs: { src: a.imagem, alt: 'Foto de ' + a.nome, loading: 'lazy', referrerpolicy: 'no-referrer' } });
      // Se a imagem não carregar, volta para o ícone da categoria.
      img.addEventListener('error', function () {
        img.remove();
        midia.insertBefore(document.createTextNode(cat.icon), midia.firstChild);
      });
      midia.appendChild(img);
    } else {
      midia.appendChild(document.createTextNode(cat.icon));
    }
    midia.appendChild(el('span', { className: 'badge badge-' + a.situacao, text: SITUACOES[a.situacao] }));

    const tags = el('div', { className: 'card-tags' }, [
      el('span', { className: 'badge badge-cat', text: cat.label }),
      a.demo ? el('span', { className: 'badge badge-demo', text: 'Exemplo fictício' }) : null
    ]);

    const botao = el('button', { className: 'btn btn-secondary', text: 'Ver detalhes', attrs: { type: 'button', 'aria-label': 'Ver detalhes de ' + a.nome } });
    botao.addEventListener('click', function (ev) { abrirDetalhes(a.id, ev.currentTarget); });

    const corpo = el('div', { className: 'card-body' }, [
      tags,
      el('h3', { text: a.nome }),
      el('div', { className: 'card-meta' }, [
        el('span', { text: '📍 ' + a.local }),
        el('span', { text: '🗓️ Ocorrência: ' + formatarData(a.data) }),
        el('span', { text: '🕒 Cadastrado em ' + formatarDataHora(a.criadoEm) })
      ]),
      el('p', { className: 'card-desc', text: a.descricao }),
      botao
    ]);

    const li = el('li', { className: 'card' + (destacar ? ' is-new' : ''), attrs: { 'data-situacao': a.situacao } }, [midia, corpo]);
    return li;
  }

  // Redesenha a lista inteira de acordo com os filtros atuais.
  function renderizar(idDestaque) {
    const resultado = filtrarAnuncios();
    listaEl.replaceChildren();
    resultado.forEach(function (a) { listaEl.appendChild(criarCartao(a, a.id === idDestaque)); });
    vazioEl.hidden = resultado.length !== 0;
    listaEl.hidden = resultado.length === 0;
    infoEl.textContent = resultado.length === 1
      ? '1 objeto encontrado'
      : resultado.length + ' objetos encontrados';
    atualizarIndicadores();
  }

  /* ---------- 6. MODAIS ---------- */

  const modalCadastro = $('#modal-cadastro');
  const modalDetalhes = $('#modal-detalhes');
  const form = $('#form-cadastro');
  let elementoAnterior = null; // quem tinha o foco antes de abrir o modal

  function abrirModal(modal, origem) {
    elementoAnterior = origem || document.activeElement;
    if (typeof modal.showModal === 'function') modal.showModal(); // <dialog> cuida do foco e do Escape
    else modal.setAttribute('open', '');
  }

  function fecharModal(modal) {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }

  // Ao fechar (botão, Escape ou clique fora), devolve o foco para onde estava.
  [modalCadastro, modalDetalhes].forEach(function (modal) {
    modal.addEventListener('close', function () {
      if (elementoAnterior && document.contains(elementoAnterior)) elementoAnterior.focus();
    });
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) fecharModal(modal); // clicou no fundo escurecido
    });
    modal.querySelectorAll('[data-fechar]').forEach(function (b) {
      b.addEventListener('click', function () { fecharModal(modal); });
    });
  });

  function abrirCadastro(origem) {
    limparErros();
    // A data da ocorrência não pode ser no futuro: define o máximo do campo.
    $('#campo-data').max = paraISO(new Date());
    abrirModal(modalCadastro, origem);
  }

  function abrirDetalhes(id, origem) {
    const a = anuncios.find(function (x) { return x.id === id; });
    if (!a) return;
    const cat = CATEGORIAS[a.categoria];
    const conteudo = $('#detalhes-conteudo');
    conteudo.replaceChildren();

    const midia = el('div', { className: 'detalhes-media ' + a.situacao });
    if (a.imagem && urlImagemValida(a.imagem)) {
      const img = el('img', { attrs: { src: a.imagem, alt: 'Foto de ' + a.nome, referrerpolicy: 'no-referrer' } });
      img.addEventListener('error', function () { img.remove(); midia.textContent = cat.icon; });
      midia.appendChild(img);
    } else {
      midia.textContent = cat.icon;
    }

    const linha = function (rotulo, valor) {
      return [el('dt', { text: rotulo }), el('dd', { text: valor })];
    };
    const lista = el('dl', { className: 'detalhes-lista' });
    []
      .concat(linha('Categoria', cat.label))
      .concat(linha('Situação', SITUACOES[a.situacao]))
      .concat(linha('Local', a.local))
      .concat(linha('Data', formatarData(a.data)))
      .concat(linha('Cadastrado em', formatarDataHora(a.criadoEm)))
      .concat(linha('Contato', a.contato))
      .concat(linha('E-mail', a.email))
      .forEach(function (n) { lista.appendChild(n); });

    // Link mailto: assunto e corpo são codificados para não quebrar a URL.
    const assunto = 'UNFind: ' + (a.situacao === 'perdido' ? 'Tenho informações sobre ' : 'Acho que é meu: ') + a.nome;
    const corpo = 'Olá, ' + a.contato + '!\n\nVi seu anúncio "' + a.nome + '" no UNFind e gostaria de conversar sobre ele.\n';
    const mailto = 'mailto:' + encodeURIComponent(a.email).replace(/%40/g, '@') +
      '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo);

    const contatoBtn = el('a', { className: 'btn btn-primary', text: '✉️ Entrar em contato', attrs: { href: mailto, id: 'btn-contato' } });

    const copiarBtn = el('button', { className: 'btn btn-secondary', text: '📋 Copiar e-mail', attrs: { type: 'button' } });
    copiarBtn.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(a.email);
        copiarBtn.textContent = '✓ E-mail copiado!';
      } catch (erro) {
        window.prompt('Copie o e-mail de contato:', a.email);
      }
    });

    const tags = el('div', { className: 'detalhes-tags' }, [
      el('span', { className: 'badge badge-' + a.situacao, text: SITUACOES[a.situacao] }),
      el('span', { className: 'badge badge-cat', text: cat.label }),
      a.demo ? el('span', { className: 'badge badge-demo', text: 'Exemplo fictício' }) : null
    ]);

    [
      midia,
      el('p', { className: 'detalhes-nome', text: a.nome }),
      tags,
      lista,
      el('p', { className: 'detalhes-desc', text: a.descricao }),
      el('p', { className: 'detalhes-aviso', text: '🔒 Os dados de contato informados são exibidos publicamente neste protótipo. Combine a devolução em local seguro e movimentado do campus.' }),
      el('div', { className: 'modal-actions' }, [contatoBtn, copiarBtn])
    ].forEach(function (n) { conteudo.appendChild(n); });

    abrirModal(modalDetalhes, origem);
  }

  /* ---------- 7. VALIDAÇÃO E CADASTRO ---------- */

  const CAMPOS = ['situacao', 'nome', 'categoria', 'local', 'data', 'descricao', 'contato', 'email', 'imagem'];
  const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function lerFormulario() {
    const fd = new FormData(form);
    const dados = {};
    CAMPOS.forEach(function (c) { dados[c] = String(fd.get(c) || '').trim(); }); // trim: remove espaços nas pontas
    return dados;
  }

  // Devolve um objeto { campo: 'mensagem' } apenas com os campos que têm erro.
  function validar(d) {
    const erros = {};
    if (!SITUACOES[d.situacao]) erros.situacao = 'Escolha se você perdeu ou encontrou o objeto.';
    if (d.nome === '') erros.nome = 'Informe o nome do objeto (não vale só espaços).';
    else if (d.nome.length < 2) erros.nome = 'O nome precisa ter pelo menos 2 letras.';
    if (!CATEGORIAS[d.categoria]) erros.categoria = 'Selecione uma categoria.';
    if (d.local === '') erros.local = 'Informe onde o objeto foi perdido ou encontrado.';
    if (d.data === '') erros.data = 'Informe a data da ocorrência.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data) || isNaN(new Date(d.data + 'T00:00:00'))) erros.data = 'Data inválida.';
    else if (d.data > paraISO(new Date())) erros.data = 'A data não pode ser no futuro.';
    if (d.descricao === '') erros.descricao = 'Descreva o objeto (não vale só espaços).';
    else if (d.descricao.length < 10) erros.descricao = 'Escreva pelo menos 10 caracteres para ajudar na identificação.';
    if (d.contato === '') erros.contato = 'Informe um nome para contato.';
    if (d.email === '') erros.email = 'Informe um e-mail de contato.';
    else if (!REGEX_EMAIL.test(d.email)) erros.email = 'Digite um e-mail válido, como nome@exemplo.com.';
    if (d.imagem !== '' && !urlImagemValida(d.imagem)) erros.imagem = 'Use um link que comece com http:// ou https://.';
    return erros;
  }

  function limparErros() {
    CAMPOS.forEach(function (c) {
      const msg = $('#erro-' + c);
      if (msg) msg.textContent = '';
      form.querySelectorAll('[name="' + c + '"]').forEach(function (campo) { campo.removeAttribute('aria-invalid'); });
    });
  }

  function mostrarErros(erros) {
    limparErros();
    let primeiro = null;
    CAMPOS.forEach(function (c) {
      if (!erros[c]) return;
      $('#erro-' + c).textContent = erros[c];
      form.querySelectorAll('[name="' + c + '"]').forEach(function (campo) { campo.setAttribute('aria-invalid', 'true'); });
      if (!primeiro) primeiro = form.querySelector('[name="' + c + '"]');
    });
    if (primeiro) primeiro.focus(); // leva o foco ao primeiro campo com problema
  }

  // Cadastro: valida -> cria objeto -> salva -> atualiza tela -> limpa formulário.
  function cadastrarAnuncio(ev) {
    ev.preventDefault();
    const dados = lerFormulario();
    const erros = validar(dados);
    if (Object.keys(erros).length > 0) {
      mostrarErros(erros);
      mostrarMensagem('Revise os campos destacados.', 'error');
      return;
    }

    const novo = {
      id: gerarId(),
      demo: false,
      nome: dados.nome,
      categoria: dados.categoria,
      situacao: dados.situacao,
      local: dados.local,
      data: dados.data,
      descricao: dados.descricao,
      contato: dados.contato,
      email: dados.email,
      imagem: dados.imagem,
      criadoEm: Date.now()
    };

    anuncios.unshift(novo);
    const salvou = salvarAnuncios(anuncios);

    // Zera filtros para o novo anúncio aparecer na lista.
    resetarFiltros(false);
    renderizar(novo.id);

    form.reset();
    limparErros();
    fecharModal(modalCadastro);

    if (salvou) mostrarMensagem('Anúncio publicado com sucesso!', 'success');
    else mostrarMensagem('Anúncio publicado, mas o navegador não permitiu salvar. Ele sumirá ao recarregar a página.', 'error');

    $('#explorar').scrollIntoView({ behavior: 'smooth' });
  }

  // Remove os exemplos antigos e recoloca os 5 originais, mantendo os anúncios do usuário.
  function restaurarDemonstracao() {
    const meus = anuncios.filter(function (a) { return !a.demo; });
    anuncios = meus.concat(criarDadosDemo());
    const salvou = salvarAnuncios(anuncios);
    resetarFiltros(false);
    renderizar();
    mostrarMensagem(salvou ? 'Dados de demonstração restaurados.' : 'Restaurado, mas não foi possível salvar no navegador.', salvou ? 'success' : 'error');
  }

  /* ---------- 8. MENSAGENS E MENU MOBILE ---------- */

  function mostrarMensagem(texto, tipo) {
    const toast = el('div', { className: 'toast toast-' + tipo, attrs: { role: tipo === 'error' ? 'alert' : 'status' } }, [
      el('span', { text: tipo === 'error' ? '⚠️' : '✅', attrs: { 'aria-hidden': 'true' } }),
      el('span', { text: texto })
    ]);
    $('#toast-area').appendChild(toast);
    setTimeout(function () { toast.remove(); }, 4500);
  }

  const navToggle = $('#nav-toggle');
  const menu = $('#menu-principal');

  function alternarMenu(abrir) {
    const aberto = typeof abrir === 'boolean' ? abrir : navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(aberto));
    navToggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', aberto);
  }

  /* ---------- 9. INICIALIZAÇÃO ---------- */

  // Sincroniza botões/campos de filtro com o objeto "filtros".
  function resetarFiltros(redesenhar) {
    filtros.texto = '';
    filtros.situacao = 'todos';
    filtros.categoria = 'todas';
    $('#busca').value = '';
    $('#filtro-categoria').value = 'todas';
    document.querySelectorAll('[data-situacao].chip-btn').forEach(function (b) {
      const ativo = b.dataset.situacao === 'todos';
      b.classList.toggle('is-active', ativo);
      b.setAttribute('aria-pressed', String(ativo));
    });
    if (redesenhar) renderizar();
  }

  function preencherCategorias() {
    const filtroSel = $('#filtro-categoria');
    const campoSel = $('#campo-categoria');
    Object.keys(CATEGORIAS).forEach(function (chave) {
      const rotulo = CATEGORIAS[chave].icon + ' ' + CATEGORIAS[chave].label;
      filtroSel.appendChild(el('option', { text: rotulo, attrs: { value: chave } }));
      campoSel.appendChild(el('option', { text: rotulo, attrs: { value: chave } }));
    });
  }

  function iniciar() {
    preencherCategorias();

    // Se for a primeira visita, grava os exemplos para já "existirem" no navegador.
    if (safeGet() === null) salvarAnuncios(anuncios);

    // Busca em tempo real
    $('#busca').addEventListener('input', function (ev) { filtros.texto = ev.target.value; renderizar(); });

    // Filtro de situação (botões)
    document.querySelectorAll('[data-situacao].chip-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        filtros.situacao = b.dataset.situacao;
        document.querySelectorAll('[data-situacao].chip-btn').forEach(function (o) {
          const ativo = o === b;
          o.classList.toggle('is-active', ativo);
          o.setAttribute('aria-pressed', String(ativo));
        });
        renderizar();
      });
    });

    // Filtro de categoria
    $('#filtro-categoria').addEventListener('change', function (ev) { filtros.categoria = ev.target.value; renderizar(); });

    $('#btn-limpar-filtros').addEventListener('click', function () { resetarFiltros(true); });
    $('#btn-restaurar-demo').addEventListener('click', restaurarDemonstracao);

    // Todos os botões "Cadastrar objeto"
    document.querySelectorAll('[data-abrir-cadastro]').forEach(function (b) {
      b.addEventListener('click', function (ev) { alternarMenu(false); abrirCadastro(ev.currentTarget); });
    });

    form.addEventListener('submit', cadastrarAnuncio);

    // Limpa o erro de um campo assim que a pessoa volta a digitar nele.
    form.addEventListener('input', function (ev) {
      const nome = ev.target.name;
      if (!nome) return;
      const msg = $('#erro-' + nome);
      if (msg) msg.textContent = '';
      form.querySelectorAll('[name="' + nome + '"]').forEach(function (c) { c.removeAttribute('aria-invalid'); });
    });

    // Menu mobile
    navToggle.addEventListener('click', function () { alternarMenu(); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { alternarMenu(false); }); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && menu.classList.contains('is-open')) { alternarMenu(false); navToggle.focus(); }
    });

    renderizar();
  }

  // Leitura simples da chave, protegida contra navegadores que bloqueiam o storage.
  function safeGet() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return undefined; }
  }

  iniciar();
})();
