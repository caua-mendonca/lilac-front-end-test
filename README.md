## Lilac — E-commerce Front-End

Teste pratico de Front-End: e-commerce de moda feminina construido com **HTML5 semantico**, **CSS3 / Sass (SCSS + BEM)**, **JavaScript vanilla** e **jQuery**. Layout responsivo, carrinho persistente via `localStorage` e pipeline de build com **Gulp**.

---

### Sumario

- [Sobre o projeto](#sobre-o-projeto)
- [Tecnologias](#tecnologias)
- [Pre-requisitos](#pre-requisitos)
- [Instalacao](#instalacao)
- [Scripts disponiveis](#scripts-disponiveis)
- [Como testar](#como-testar)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Observacoes](#observacoes)
- [Autor](#autor)

---

### Sobre o projeto

O projeto **Lilac** e composto por tres paginas:

| Pagina | Arquivo | Descricao |
|---|---|---|
| Home | `index.html` | Hero banner, beneficios, banners de categoria, grid de destaques, carrossel de lancamentos, newsletter |
| Produto | `produto.html` | Galeria de imagens, detalhes, selecao de tamanho, descricao, produtos relacionados |
| Carrinho | `carrinho.html` | Lista de itens, controle de quantidade, resumo do pedido, calculo de frete |

#### Requisitos do teste

- **HTML5, CSS3 e JS** (com preferencia por **jQuery**)
- **Responsivo** (desktop e mobile)
- Utilizar framework de CSS (**Sass**, neste projeto)
- **Carrinho**: ao adicionar produto a quantidade deve atualizar; ao recarregar a pagina os itens devem permanecer
- Ao menos **1 produto da Home** deve redirecionar para a **pagina de descricao**
- (Extra) **Automacao** com **Gulp**

#### Destaques tecnicos

- **HTML5 semantico** — `<header>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<nav>`
- **Acessibilidade (WCAG)** — skip link, `aria-label`, `aria-live`, roles, hierarquia de headings
- **SCSS + BEM** — tokens de design centralizados, partials por componente, nomenclatura Block Element Modifier
- **Gulp pipeline** — compilacao Sass, Autoprefixer, CSSNano (minificacao), sourcemaps, BrowserSync (live reload)
- **Responsive** — mobile-first com breakpoints em 640px, 900px e 1100px
- **Google Fonts** — Darker Grotesque para titulos de secao

#### Prototipo (Figma)

- **Arquivo**: [Lilac (Figma)](https://www.figma.com/design/s2m6EIEJkdPCVYJ4aubvSH/Lilac?node-id=0-1&m=dev)
- **Senha**: `123456`

---

### Tecnologias

| Ferramenta | Versao | Funcao |
|---|---|---|
| Node.js | >= 18 | Runtime JavaScript |
| npm | >= 9 | Gerenciador de pacotes |
| Gulp | 5.x | Task runner (build pipeline) |
| Sass | 1.77+ | Pre-processador CSS |
| Autoprefixer | 10.x | Vendor prefixes automaticos |
| CSSNano | 7.x | Minificacao CSS |
| BrowserSync | 3.x | Dev server com live reload |
| jQuery | CDN | Manipulacao DOM e eventos |

---

### Pre-requisitos

1. **Node.js** versao 18 ou superior — [download](https://nodejs.org/)
2. **npm** versao 9 ou superior (incluido com o Node.js)
3. **Git** — [download](https://git-scm.com/)

Verifique as versoes instaladas:

```bash
node -v   # ex: v18.20.0
npm -v    # ex: 9.8.1
git --version
```

---

### Instalacao

```bash
# 1. Clone o repositorio
git clone https://github.com/cMendoncaaa/lilac-front-end-test.git

# 2. Entre na pasta do projeto
cd lilac-front-end-test

# 3. Instale as dependencias
npm install
```

---

### Scripts disponiveis

| Comando | Descricao |
|---|---|
| `npm run dev` | Compila o projeto, inicia o servidor local (BrowserSync em `localhost:3000`) e observa alteracoes com live reload |
| `npm run build` | Compila para producao — SCSS minificado, HTML/JS copiados, imagens copiadas. Saida em `dist/` |
| `npm run clean` | Remove a pasta `dist/` |

#### Desenvolvimento

```bash
npm run dev
```

O servidor abre em **http://localhost:3000**. Qualquer alteracao em `.html`, `.scss`, `.js` ou imagens dentro de `src/` dispara recompilacao e refresh automatico.

#### Build de producao

```bash
npm run build
```

Pipeline de build:

1. **clean** — remove `dist/`
2. Em paralelo:
   - **html** — copia `src/**/*.html` para `dist/`
   - **stylesBuild** — compila SCSS + Autoprefixer + CSSNano (minificacao)
   - **js** — copia `src/assets/js/**/*.js` para `dist/assets/js/`
   - **img** — copia imagens de `src/assets/img/` para `dist/assets/`

#### Limpar build

```bash
npm run clean
```

---

### Como testar

#### Home (`index.html`)

- **Adicionar ao carrinho**: clique no botao `+` em um card — abre a **Sacola (drawer)** e o **badge** atualiza
- **Persistencia**: recarregue a pagina (F5) — a quantidade no badge permanece (`localStorage`)
- **Redirecionamento**: clique no nome/imagem de um card — navega para `produto.html?id=...`

#### Produto (`produto.html?id=camiseta-preta`)

- Selecionar tamanho e clicar em **Comprar** — adiciona ao carrinho e abre a Sacola

#### Carrinho (`carrinho.html`)

- **Aumentar/diminuir** quantidade pelos botoes `+` / `-`
- **Remover item** e **Remover todos os itens**
- Totais/subtotal atualizam e persistem ao recarregar

#### Persistencia do carrinho

O carrinho e salvo no `localStorage` com a chave **`lilac_cart_v1`**. Para resetar:

```js
localStorage.removeItem("lilac_cart_v1");
```

---

### Estrutura de pastas

```
lilac-front-end-test/
├── dist/                          # Build gerado (nao editar)
├── src/
│   ├── index.html                 # Pagina inicial (Home)
│   ├── produto.html               # Pagina de produto
│   ├── carrinho.html              # Pagina do carrinho
│   └── assets/
│       ├── img/                   # Imagens SVG e PNG
│       ├── js/
│       │   ├── app.js             # Menu mobile, utilidades de UI
│       │   ├── cart.js            # Carrinho + drawer + persistencia
│       │   ├── products.js        # Catalogo de produtos (mock)
│       │   ├── utils.js           # Helpers (formatacao BRL, querystring)
│       │   └── pages/
│       │       ├── home.js        # Scripts da home
│       │       └── product.js     # Scripts da pagina de produto
│       └── scss/
│           ├── styles.scss        # Entrypoint SCSS
│           ├── _tokens.scss       # Design tokens (cores, breakpoints)
│           ├── _base.scss         # Reset e estilos globais
│           ├── _layout.scss       # Grid e containers
│           ├── components/
│           │   ├── _header.scss   # Header, topbar, nav, menu mobile
│           │   ├── _footer.scss   # Footer, newsletter, bandeiras
│           │   ├── _cards.scss    # Product cards, grid, carrossel
│           │   ├── _buttons.scss  # Botoes
│           │   └── _drawer.scss   # Drawer do carrinho
│           └── pages/
│               ├── _home.scss     # Hero, banners, beneficios, promo
│               ├── _product.scss  # Galeria, detalhes, tamanhos
│               └── _cart.scss     # Tabela do carrinho, resumo
├── gulpfile.js                    # Configuracao do Gulp
├── package.json                   # Dependencias, scripts e metadados
└── README.md
```

---

### Observacoes

- As imagens estao em **SVG** exportadas do Figma para manter o projeto leve.
- `dist/` e **gerado automaticamente** — o desenvolvimento deve ser feito em `src/`.
- Todo codigo foi feito exclusivamente para o teste, conforme as observacoes do enunciado.

---

### Autor

**Caua Mendonca** — [@caua-mendonca](https://github.com/caua-mendonca)
- Email: devcauamartello@gmail.com
