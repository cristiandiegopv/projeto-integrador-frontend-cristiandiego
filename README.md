# Amanda Janine | Nutricionista

Site profissional de Amanda Janine, nutricionista recém-formada pela Unipê e em pós-graduação em saúde da mulher. O público são futuras pacientes que querem conhecer as áreas de atuação, comparar os planos de acompanhamento (presencial e online) e entrar em contato. O objetivo é apresentar a profissional e levar a paciente do plano escolhido direto ao WhatsApp, com a mensagem pronta.

Projeto Integrador da disciplina de Desenvolvimento Front-end para Web.

## Tecnologias

- HTML5 semântico (`header`, `nav`, `main`, `section`, `footer`, `form`, `video`)
- CSS3 (variáveis, Flexbox, Grid, estados de link, layout responsivo)
- JavaScript puro, sem bibliotecas ou frameworks

## Capturas de tela

**Desktop**

<img src="assets/images/print_desktop.png" alt="Página inicial em desktop" width="700">

**Celular**

<img src="assets/images/print_celular.png" alt="Página inicial em celular" width="280">

## Estrutura de pastas

```
projeto-integrador-frontend-cristiandiego/
├── index.html
├── sobre.html
├── README.md
├── .gitignore
├── css/
│   ├── reset.css
│   └── style.css
├── js/
│   └── script.js
└── assets/
    ├── images/
    └── videos/
```

## Como executar

1. Clone o repositório: `git clone https://github.com/cristiandiegopv/projeto-integrador-frontend-cristiandiego`
2. Abra a pasta no VS Code.
3. Abra o `index.html` no navegador, ou use a extensão **Live Server** (botão direito no arquivo, "Open with Live Server").

Não há instalação de dependências.

## Funcionalidades

- Menu de navegação com âncoras para cada seção
- Áreas de atuação em grade responsiva
- Tabelas dos planos presenciais e online
- Escolha de plano: busca por nome, filtro por modalidade e filtro de planos mensais, com resumo atualizado
- Painel de confirmação, lista "Seu pedido" e link para o WhatsApp com os planos escolhidos
- Vídeo com formatos alternativos (WebM e MP4), poster e controles
- Formulário de contato com validação nativa do HTML

## Mapa dos requisitos

| Requisito | Onde foi atendido |
|---|---|
| Grid com pseudo-classe estrutural e hover com `transform` | `css/style.css`: `.grade-areas`, `.grade-areas li:first-child` e `.grade-areas li:hover` |
| Página legível em celular e desktop | `css/style.css`: bloco "Responsividade" (`.tabela-rolagem`, `main`, `img, video`); `index.html`: `meta viewport` |
| Lógica: `if / else if / else` | `js/script.js`, função `classificarFaixa` |
| Lógica: `switch` | `js/script.js`, função `descreverModalidade` |
| Lógica: `for...of` com acumulador | `js/script.js`, função `somarPedido` |
| Lógica: `while` | `js/script.js`, função `buscarPrimeiroPorModalidade` |
| Comentário de planejamento | `js/script.js`, topo do arquivo |
| Funções que processam e classificam | `js/script.js`: `calcularPrecoMensal` e `classificarFaixa` |
| `Number()`, `const`/`let` e escopo local | `js/script.js`: `tratarCliqueResultado` (`Number`) e comentário em `calcularPrecoMensal` |
| `map`, `filter` e `reduce` | `js/script.js`: `desenhar` (`map`, `filter`) e `calcularMediaMensal` (`reduce`) |
| Elementos criados com `createElement`/`textContent` e classes CSS | `js/script.js`: `criarElementoPlano`, `criarElementoPedido`; `css/style.css`: `.faixa-*` |
| Eventos (a): botão com `aria-pressed`/`aria-expanded` | `index.html`: `#botao-mensais`; `js/script.js`: `criarElementoPlano` |
| Eventos (b): delegação de eventos | `js/script.js`, função `tratarCliqueResultado` |
| Eventos (c): busca e filtro | `js/script.js`, função `iniciarFiltros` |
| Eventos (d): resumo com `aria-live` | `index.html`: `#resumo` e `#resumo-pedido` |
| Eventos (e): sem `innerHTML` com texto digitado | `js/script.js`: só `textContent` e `replaceChildren` |
| Script no fim do `<body>` com `defer` | `index.html`, última linha antes de `</body>` |
| Um único arquivo JavaScript | `js/script.js` |

## Créditos

- **Foto da Amanda Janine:** usada com autorização dela.
- **Vídeo e poster:** baixados de um site de conteúdo sem direitos autorais, possivelmente gerado por IA. O endereço e a licença exata não foram registrados na época e não puderam ser confirmados depois. Por isso, em uma versão pública, o vídeo seria substituído por mídia própria ou de um banco com licença documentada.- **Layout:** paleta e estilo inspirados em um site de nutrição visto em um vídeo de referência.
- **Fontes, ícones e bibliotecas:** nenhuma externa.

## Autor

Cristian Diego | RGM 48955817 | Análise e Desenvolvimento de Sistemas
