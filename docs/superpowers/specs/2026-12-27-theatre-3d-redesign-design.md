# Design: Redesign 3D/WebGL com Three.js + Theatre.js

**Data:** 2026-12-27  
**Projeto:** Lucas Constantino — Gestor de Tráfego Pago (`lucasconstantino`)

## Intenção e Objetivo
Elevar o site atual de Lucas Constantino preservando sua identidade editorial (Clash Display + Satoshi, paleta quente claro/escuro e destaque laranja `oklch(58% .21 39)`), substituindo o uso básico de GSAP + ScrollTrigger por uma experiência cinematográfica movida por **Theatre.js** (`@theatre/core` + `@theatre/studio`) e **Three.js**.

A cena 3D e a tipografia trabalham juntas para comunicar **direção, precisão e movimento com intenção** — os pilares da gestão de tráfego pago de Lucas.

## Objetivos, Não-Objetivos e Anti-Objetivos
- **Objetivos:**
  - Cena 3D/WebGL editorial e abstrata inspirada diretamente nos blocos em "L" e na seta direcional `↗` do logotipo da marca.
  - Coreografia completa via **Theatre.js** (`project` → `sheet` → `sequence`):
    - **Sequência de abertura (`Intro`):** entrada coordenada da escultura 3D, câmera e linhas do hero.
    - **Sequência guiada pelo scroll (`Scroll`):** transição contínua de câmera, rotação/expansão dos blocos 3D, iluminação e elementos tipográficos ao longo das seções (`Hero → Serviços → Método → Sobre → Contato`).
    - **Micro-interações DOM/SVG:** reação sutil ao mouse (parallax/lookAt amortecido), hover magnético/suave nos CTAs, transições fluidas nos `<details>` de serviços e monograma `LC`.
  - Sincronização total da iluminação, materiais e atmosfera 3D com o alternador de **tema claro/escuro**.
  - **Modo Studio opcional:** em ambiente de desenvolvimento (`npm run dev` com `?studio=1`), carrega `@theatre/studio` dinamicamente para edição visual de keyframes, curvas e câmera — sem incluir o Studio no bundle de produção (`dist/`).
  - Limpeza de detalhes pendentes do site atual:
    - Remover `"Feito com Perplexity"` do rodapé.
    - Atualizar o texto de fallback do `<dialog>` de contato para refletir que o WhatsApp já está configurado (mantendo-o apenas como fallback seguro caso o número seja removido).
  - Acessibilidade e desempenho: `prefers-reduced-motion` renderiza um quadro estático elegante sem loop de animação; detecção de ausência de WebGL faz fallback gracioso para o layout editorial puro; pixel ratio limitado (`Math.min(devicePixelRatio, 2)`) e geometria otimizada para mobile.
- **Não-Objetivos:**
  - Alterar o texto comercial principal, serviços ou número de WhatsApp (`5548998201160`).
  - Adicionar bibliotecas de UI pesadas (React, TailwindCSS, etc.) — mantemos HTML + Vanilla CSS + JS modular com Vite.
  - Criar efeitos 3D barulhentos (partículas neon, fundos com grade, roxo em fundo escuro).
- **Anti-Objetivos:**
  - Comprometer legibilidade do título do hero ou contraste no tema claro/escuro.
  - Travar o carregamento em dispositivos móveis ou deixar o canvas bloqueando cliques nos botões/links (`pointer-events: none`).

## Restrições
- Manter compatibilidade com deploy estático via pasta `dist/` (sem backend).
- Manter `index.html`, `base.css` e `style.css` com Vanilla CSS e as fontes já usadas (Clash Display e Satoshi).
- Usar `window.location.search` (`?studio=1`) em modo dev (`import.meta.env.DEV`) para inicializar `@theatre/studio`, garantindo que `@theatre/studio` não pese na produção.

## Abordagens Consideradas
1. **Vite + Three.js + `@theatre/core` + `@theatre/studio` (Escolhida)**
   - Adiciona `package.json` e Vite, empacota `three` e `@theatre/core` em `dist/`, permite estado JSON exportado do Theatre.js (`src/theatre/state.json`) e habilita o editor visual real em desenvolvimento.
2. **Estático puro com `importmap` via CDN (`esm.sh`)**
   - Mantém apenas arquivos soltos na raiz sem bundler, mas depende de CDN externo e inviabiliza o uso integrado do `@theatre/studio` local.

A opção **1** foi escolhida pelo usuário pela confiabilidade de build, zero dependência de CDN para bibliotecas e capacidade real de edição no Theatre.js Studio.

## Arquitetura Planejada
- `package.json` + `vite.config.js`: configuração Vite com `base: './'` para portabilidade em qualquer hospedagem estática.
- `index.html`: estrutura semântica atualizada com canvas WebGL de fundo fixo (`#scene-canvas`) e metadados SEO/Open Graph refinados; remoção da referência a `vendor/gsap.min.js` e `vendor/ScrollTrigger.min.js`.
- `src/styles/base.css` e `src/styles/style.css`: tokens e estilos editoriais existentes preservados e aprimorados (camadas `z-index`, integração visual com o canvas 3D, transições de seção, indicador discreto de progresso de scroll, micro-interações em botões e accordions).
- `src/scene/sculpture.js`: escultura 3D modular em Three.js representando as 3 hastes em "L" do logotipo (`LUCAS CONSTANTINO`) + seta direcional `↗` extrudada/facetada, com materiais PBR calibrados (fosco arquitetônico claro/escuro + metal/cerâmica laranja de destaque), iluminação de estúdio de 3 pontos, anel/trilha orbital sutil e resposta ao tema claro/escuro.
- `src/scene/theatre.js`: inicialização do projeto Theatre.js (`getProject`), sheet principal (`LucasSite`), objetos animáveis (`camera`, `sculpture`, `accentArrow`, `lighting`, `heroType`, `ticker`, `methodMark`, `monogram`), estado JSON validado com keyframes e curvas Bezier refinadas (`src/scene/state.json`), além de carregamento dinâmico opcional de `@theatre/studio` em dev (`?studio=1`).
- `src/main.js`: cola tudo — tema claro/escuro, WhatsApp/dialog, scroll scrubber amortecido (`lerp`) que mapeia o progresso da página na sequência `Scroll` do Theatre.js, parallax suave do ponteiro, `IntersectionObserver` para revelações editoriais, resize responsivo, pausa em `visibilitychange` e fallback para `prefers-reduced-motion`/sem WebGL.
- Remoção dos scripts antigos não usados (`vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, arquivos soltos antigos substituídos pela estrutura Vite).

## Decisões Técnicas (Definidas pelo Construtor)
- **Paleta 3D:** materiais sincronizados via variáveis hex equivalentes aos tokens `oklch` do CSS para máxima fidelidade nos dois temas (claro: creme arquitetônico + grafite + laranja vibrante; escuro: carvão quente + marfim + laranja cobre luminoso).
- **Framing da câmera:** no hero, a escultura ocupa principalmente o quadrante direito/central com profundidade, deixando a tipografia do `h1` totalmente legível; ao rolar, a câmera faz uma coreografia em arco passando por enquadramentos mais amplos/laterais em Serviços, Método (modo escuro) e Sobre, abrindo espaço no Contato.
- **Performance:** `WebGLRenderer` com `antialias: true`, `powerPreference: 'high-performance'`, `alpha: true`, `toneMapping: ACESFilmicToneMapping`, DPR limitado a 2 e sem sombras pesadas em tempo real (usando iluminação direcional + hemisférica + ambiente procedural leve com `PMREMGenerator`).
- **Studio shortcut:** em dev (`npm run dev`), acessar `/?studio=1` abre o painel visual do Theatre.js Studio com os mesmos objetos e keyframes.

## Verificação
- Build de produção (`npm run build`) sem erros nem warnings críticos.
- Verificação visual e funcional em servidor local usando o subagente de browser (desktop + mobile, tema claro + escuro, scroll completo do hero ao contato, accordions de serviços, modal/botão de contato e ausência de erros no console).
