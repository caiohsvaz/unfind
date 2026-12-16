# UNFind — Achados e Perdidos

Protótipo acadêmico de uma plataforma de achados e perdidos para a comunidade universitária, desenvolvido para o **Hackathon Semana Ubíqua 2026 — UNAMA** (tema: *Soluções em Sistemas Digitais*).

> ⚠️ Este é um **protótipo acadêmico**. Não é um serviço oficial da UNAMA nem de qualquer outra instituição.

## Problema identificado

A falta de um canal digital centralizado dificulta a comunicação entre estudantes que perderam objetos e pessoas que os encontraram dentro da universidade.

## Solução proposta

Uma plataforma web simples, intuitiva e acessível onde qualquer pessoa pode **cadastrar, pesquisar e filtrar** anúncios de objetos perdidos ou encontrados e entrar em contato por e-mail para combinar a devolução.

## Público-alvo

Estudantes, professores e funcionários de instituições de ensino.

## Tecnologias utilizadas

- HTML5 (estrutura semântica)
- CSS3 (layout responsivo com Grid/Flexbox, variáveis CSS)
- JavaScript puro (Vanilla JS)
- `localStorage` para persistência local

Sem frameworks, sem build, sem servidor, sem bibliotecas externas e sem fontes carregadas da internet (a fonte Inter é usada se estiver instalada; caso contrário, Arial).

## Funcionalidades

- Cabeçalho com navegação (menu adaptado para celular) e botão "Cadastrar objeto".
- Seção principal (hero) com chamada para pesquisar ou cadastrar.
- **Indicadores** (cadastrados, perdidos, encontrados) calculados automaticamente a partir dos anúncios existentes.
- **Pesquisa em tempo real** por nome, descrição e local, ignorando maiúsculas/minúsculas e acentos.
- **Filtros combináveis** por situação (Todos/Perdidos/Encontrados) e categoria (Eletrônicos, Documentos, Materiais escolares, Acessórios, Roupas, Outros), em conjunto com a pesquisa.
- **Cartões** em grid responsivo com ícone da categoria (ou imagem, se houver URL válida), status colorido, local, datas e descrição resumida.
- **Cadastro de objetos** em modal, com validação:
  - campos obrigatórios; nome e descrição não podem ser só espaços;
  - e-mail em formato válido;
  - data da ocorrência não pode ser futura;
  - URL de imagem opcional, aceitando apenas `http` ou `https`.
- **Detalhes do objeto** em modal (fecha com botão, `Esc` ou clique fora), com botão **"Entrar em contato"** que abre o aplicativo de e-mail via `mailto:`.
- Aviso de que os dados de contato informados são exibidos publicamente no protótipo.
- Seção "Como funciona" (Cadastre → Encontre → Conecte-se).
- **5 anúncios de exemplo fictícios**, identificados com a etiqueta "Exemplo fictício", e botão **"Restaurar dados de demonstração"** (mantém os anúncios criados por você).
- Persistência: os anúncios continuam após atualizar a página; dados ausentes ou corrompidos no `localStorage` não quebram o site.
- Segurança: conteúdo digitado pelo usuário é inserido com `textContent` (nunca com `innerHTML`); URLs de imagem são validadas.
- Acessibilidade: HTML semântico, `label` em todos os campos, foco visível, navegação por teclado, modais com gerenciamento de foco (`<dialog>`), `aria-live` para mensagens, respeito a `prefers-reduced-motion`.

## Estrutura de arquivos

```
UNFind/
├── index.html      # estrutura da página, formulário e modais
├── style.css       # identidade visual e responsividade
├── script.js       # toda a lógica (dados, filtros, validação, modais)
├── README.md
└── assets/
    └── imagens/
        └── favicon.svg   # logotipo/ícone
```

## Como executar

1. Baixe ou clone a pasta `UNFind`.
2. Abra `index.html` no navegador (duplo clique) **ou**, no VS Code, abra a pasta e use a extensão *Live Server* → "Open with Live Server".

Não é necessário instalar nada nem ter internet.

### Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie os arquivos (o `index.html` deve ficar na raiz).
2. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main` e pasta `/ (root)`.
3. Aguarde alguns minutos; o site ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Limitações do protótipo

- Os registros ficam **somente no `localStorage` do navegador** de quem usa. Isso significa que **não são compartilhados entre pessoas, navegadores ou dispositivos**: um anúncio cadastrado no seu computador não aparece no de outra pessoa.
- Limpar os dados do navegador, ou usar janela anônima, apaga os anúncios (os exemplos voltam na próxima visita).
- **Não há backend, banco de dados remoto nem autenticação.** O e-mail de contato é apenas exibido; não há verificação de identidade.
- Não há upload de imagens: só é possível informar o link de uma imagem já hospedada.
- Não é possível editar nem excluir um anúncio individualmente.
- Os indicadores contam todos os anúncios existentes, **inclusive os exemplos fictícios** (a página avisa isso).
- O botão "Entrar em contato" depende de um aplicativo de e-mail configurado; o botão "Copiar e-mail" oferece uma alternativa.
- Antes da apresentação, realize testes manuais no navegador e no celular, incluindo os dois temas e o botão de copiar e-mail.

## Melhorias futuras (não implementadas nesta versão)

- Banco de dados compartilhado.
- Autenticação de estudantes.
- Upload real de imagens.
- Notificações.
- Sistema de reivindicação e confirmação de propriedade.
- Moderação de anúncios.
- Integração com setores administrativos da universidade.
- Histórico de devoluções.

## Créditos dos desenvolvedores

- **Pietro Rafael de Freitas Barra** — Ciência da Computação, 2º semestre, turno da manhã
- **Caio Henrique do Santos Vaz** — Ciência da Computação, 2º semestre, turno da manhã

Desenvolvido para a Semana Ubíqua 2026 — UNAMA.


### Melhorias de interface
- Alternância entre modo claro e escuro, com preferência salva no navegador.
- Botão **Copiar e-mail** nos detalhes do anúncio, como alternativa ao link `mailto:`.

> Nota técnica: as chaves internas `campusfind.tema` e `campusfind.anuncios.v1` foram preservadas para manter compatibilidade com os dados salvos antes da mudança de nome.
