# Portfólio pessoal

Base em Next.js (App Router), TypeScript, Tailwind CSS e ESLint.

## Executar localmente

Requisitos: Node.js 24 e npm, tal como na CI.

```sh
npm ci
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Verificar

```sh
npm run lint
npm run build
```

O workflow `.github/workflows/ci.yml` executa `npm ci`, lint e build em cada
push e pull request, com permissões apenas de leitura e Actions fixadas por SHA.
Não contém passos de publicação nem usa segredos de deploy.

## Headers e dependências

`next.config.ts` aplica a todas as rotas CSP, HSTS (`max-age=31536000`),
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` e
`X-Frame-Options: DENY`. A CSP inclui `frame-ancestors 'none'` e bloqueia frames,
objetos e scripts de outras origens. Fontes de `next/font`, imagens e chunks de
animação são servidos pela própria aplicação.
O endpoint de imagens mantém a política mais restritiva do Next.js, com scripts
bloqueados, sandbox e `frame-ancestors 'none'`.

A CSP é compatível com a geração estática atual, mas **não é uma CSP estrita
com nonces**: permite scripts inline para o bootstrap do Next.js e estilos inline
para React/GSAP. `unsafe-eval` e WebSockets são permitidos apenas em desenvolvimento.
Os atributos de eventos inline são bloqueados por `script-src-attr 'none'`.
Uma migração para nonces por pedido exigiria rever a renderização dinâmica e o
cache. Consultar a [documentação CSP do Next.js](https://nextjs.org/docs/app/guides/content-security-policy).

HSTS só é aplicado pelos navegadores em HTTPS; não inclui `preload` nem
`includeSubDomains`, pois ainda não há domínio definitivo. A política de permissões
desativa câmara, microfone, geolocalização, pagamentos e USB, mantendo a cópia do
email disponível.

Auditoria desta task: `npm audit` encontrou **0 vulnerabilidades**, sem correções
de segurança pendentes. Não foi necessário executar atualizações forçadas.
`npm ci` pode apresentar avisos de peer dependencies de plugins transitivos do
ESLint que ainda declaram suporte até à versão 9; o projeto usa ESLint 10.
Esses avisos não são vulnerabilidades reportadas pelo audit.

## Deploy na Vercel — apenas após autorização

Este trabalho não faz push nem deploy. Para publicar posteriormente:

1. Obter autorização antes do push e da criação de qualquer deployment.
2. Importar o repositório no painel da Vercel, escolhendo o preset Next.js,
   diretório raiz `.`, Node.js 24, instalação `npm ci` e build `npm run build`.
3. Configurar `NEXT_PUBLIC_SITE_URL` apenas quando houver URL público confirmado;
   caso contrário, manter o fallback Vercel descrito abaixo. Não guardar tokens
   ou credenciais no repositório.
4. Rever a configuração antes de carregar em Deploy. Depois da publicação
   autorizada, verificar HTTPS, headers, fontes, animações e as rotas de SEO.

A ligação Git da Vercel pode criar deployments automaticamente a cada push;
rever esse comportamento antes de a ativar. A CI aqui incluída apenas valida
o código. Ver [Next.js na Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
e [deployments por Git](https://vercel.com/docs/git).

## SEO e URL público

Copiar `.env.example` para `.env.local` quando houver um URL confirmado e definir
`NEXT_PUBLIC_SITE_URL` com a origem pública. Não é necessário definir um domínio
para desenvolver ou testar localmente.

A resolução em `profile.ts` é: `NEXT_PUBLIC_SITE_URL`; em desenvolvimento,
`http://localhost:3000`; em produção, `https://` seguido de
`VERCEL_PROJECT_PRODUCTION_URL`, quando disponível. Sem ambas em produção,
canonical e URLs do sitemap são omitidos, sem endereços fictícios. É necessário
voltar a fazer build depois de alterar estas variáveis.

Metadata e Open Graph usam os dados do perfil. `/og` serve a imagem social;
o respetivo URL só é incluído quando há origem configurada. `/robots.txt` permite
indexação e só anuncia o sitemap com origem conhecida. `/sitemap.xml` contém
apenas a página principal quando há URL disponível. O favicon representa «AC».

A animação é carregada num chunk separado, após o evento load, dois frames e um
período livre do navegador. O HTML não fica à espera de GSAP.
O retrato mantém `next/image`, `sizes`, carregamento prioritário e proporções
reservadas. Os overlays continuam com `aria-hidden` e sem eventos de ponteiro.

### Medição local anterior à revisão de conteúdo e layout

Lighthouse 13.9.1, navegação mobile com throttling simulado, sobre `npm run build`
e `npm start`, em `http://127.0.0.1:3100/`: Performance **98**, Acessibilidade
**100**, Boas práticas **100**, SEO **100**. FCP/LCP: **0,9 s**, TBT: **160 ms**,
CLS: **0**. Estes valores são de uma execução local anterior às novas secções,
sem deploy; não representam uma nova medição desta revisão de conteúdo e layout.

Verificação adicional em 360, 768 e 1440 px: sem deslocação horizontal, auditoria
A/AA sem violações e navegação por teclado com foco visível. O campo focado é
reposicionado quando fica atrás do header ou da barra inferior.

Para repetir a medição (Chrome instalado):

```sh
npx lighthouse http://localhost:3000 --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=html --output=json --output-path=lighthouse-mobile
```

Para executar a versão de produção após o build:

```sh
npm start
```

## Conteúdo e regras

- `src/content/profile.ts`: única fonte tipada de conteúdo e metadados do site.
- `src/app`: página inicial, layout e estilos de base.
- `src/components/ui`: componentes reutilizáveis `Section`, `Button`, `Tag` e `Card`.
- `src/components`: Hero, Projetos, Sobre, Formação e Especialidade, Serviços e
  Ferramentas, Percurso, Contacto, header com menu móvel e footer.
- `AGENTS.md`: regras de execução e dados fornecidos.

Texto em português de Moçambique (`pt-MZ`). Dados em falta ficam documentados
com comentários `TODO` no código e campos `null`, sem serem apresentados no site.
A página inicial apresenta, por ordem, Hero, Projetos, Sobre, Formação e
Especialidade, Serviços e Ferramentas, Percurso e Contacto, seguidos do footer.
As seis âncoras constam do menu, recolhido abaixo de 1024 px para manter espaço
para todos os destinos. A secção `contacto` apresenta botões WhatsApp,
email, GitHub e cópia do email, sem número de telefone em texto.

O formulário de contacto valida nome e mensagem, incluindo campos só com espaços,
e abre o WhatsApp com o texto codificado por `URLSearchParams`, sem backend.
O envio final é feito pelo utilizador no WhatsApp. Os limites são 100 caracteres
para o nome e 2000 para a mensagem. A cópia usa a Clipboard API e oferece um
campo selecionado para cópia manual quando o navegador a recusa.

O footer apresenta nome, Maputo e o ano do relógio do dispositivo, atualizado
no navegador sem depender de um novo build, e «Why not me?» em destaque discreto
com `lang="en"`, vindo de `profile.footer.motto`. Os links externos incluem
`rel="noopener noreferrer"`.

O texto do Hero fica em `profile.hero`, e os destinos de WhatsApp, GitHub e email
vêm de `profile.contacts`. O título do Hero é o único `h1` da página.
O retrato usa `public/foto.png` com `next/image`. Se o ficheiro não existir na
geração da página, ou se a imagem falhar ao carregar, aparece um bloco com as
iniciais `AC`. Os dois estados reservam o mesmo espaço.
No Hero, a foto fica centrada à frente da palavra gigante «PORTFÓLIO», vermelha
e decorativa (`aria-hidden`). A imagem mantém as cores originais, sem filtros; o ficheiro original não é alterado. O título e a apresentação ficam numa
área própria, sem sobreposição com a composição decorativa.

A secção Projetos lê os projetos de `profile.projects`
e o cabeçalho e etiquetas de `profile.projectsSection`. O OneHealth é o
projeto principal, com destaque para offline-first e deploy completo no Azure.
O card do Ahifambi apresenta o contexto autorizado do teste de intrusão à
componente web e o papel «Pentest web», sem vulnerabilidades, resultados,
endpoints ou capturas. Todos os cards apresentam descrição e tags; o papel
só é mostrado quando fornecido. As tags de hotelaria identificam o contexto
e as funcionalidades fornecidas, sem inventar tecnologias.

Os campos por confirmar são omitidos. Só são apresentados links de demo ou
repositório quando existem nos dados; atualmente não há links nos cards.
As imagens fornecidas em public/projects são conceitos visuais em JPEG, apresentados na íntegra com next/image e legenda discreta.
A grelha usa uma coluna no telemóvel, duas a partir de 768 px e três a partir
de 1024 px; o projeto principal ocupa a largura da grelha.

Sobre usa `profile.about` para o cabeçalho e a apresentação. O Hero indica que
a formação em Engenharia Informática e de Telecomunicações está em curso.

Formação e Especialidade usa `profile.educationSection`: licenciatura em
Engenharia Informática e de Telecomunicações, 2022 a 2027, com conclusão prevista
em 2027, sem universidade. As certificações vêm de
`profile.certificationsAndTraining`, em cards só com os nomes fornecidos,
sem datas, códigos adicionais ou links. As especialidades são as fornecidas.

Serviços e Ferramentas usa `profile.servicesSection`: cinco serviços e skills
agrupadas em Frontend, Mobile, Backend, Bases de dados, DevOps e Cloud.
Os grupos são derivados da stack existente em `profile.stack`, sem novas
tecnologias, percentagens nem barras de progresso. A hierarquia é `h2` da
secção, `h3` de Serviços/Ferramentas e `h4` de cada grupo.

Percurso usa `profile.journey` para os quatro passos ordenados: Desenhar,
Construir, Publicar, Atacar e corrigir. O título da secção é `h2` e os passos
usam `h3`. A stack e as certificações não são repetidas no Sobre ou no Percurso.
Esta revisão altera apenas conteúdo e layout, sem editar o motor de animação.

Cada secção usa `Section` com uma etiqueta pequena numerada e um único `h2`
composto por duas linhas, com a segunda em vermelho. Os textos e o tom das
etiquetas são definidos pelo tipo `SectionHeadingContent` em `profile.ts`.
Projetos, Formação e Ferramentas recebem laranja apenas na palavra da etiqueta;
Sobre, Percurso e Contacto mantêm cinzento. O Hero continua a ser o único `h1`.

## Identidade visual

Os tokens ficam em `:root` no `src/app/globals.css` e são expostos ao Tailwind
através de `@theme inline`. Incluem cores, fontes, largura máxima, margens,
altura do header e raio dos componentes.

- Fundo preto em todo o site: `--background` e `--surface` (`#000000`).
- Superfícies: `--surface` e `--surface-raised`.
- Texto: `--foreground` e `--muted`.
- Acento principal vermelho: `--accent` e variantes `--accent-solid` para botões
  com texto branco. Não há tokens verde-água ou âmbar.
- Laranja pontual em palavras de algumas etiquetas: `--label-accent` (`#ff9a52`).
- Azul exclusivamente nos tokens `--wireframe-*`, reservados à fase
  wireframe do Hero e sem aplicação no estado final do site.
- Bordas decorativas: `--border`; bordas dos controlos: `--border-strong`.
- Fontes via `next/font`: Plus Jakarta Sans (títulos), Figtree (texto) e Geist (menu, botões e etiquetas).

O menu móvel é um disclosure: permite Tab, fecha com Escape (devolve o foco ao
botão), ao escolher uma âncora ou ao clicar fora. A navegação usa deslocação
imediata, com espaço para o header fixo. Hero e secções partilham o motor de construção.

## Construção por secção — Task 14

A Task 13 foi aprovada. Hero, Projetos, Sobre, Formação, Ferramentas, Percurso,
Contacto e footer partilham agora o motor de agentes, incluindo a frase inglesa
do footer com o atributo de idioma próprio. O motor anterior foi retirado.

BuildExperience carrega BuildController num chunk separado após o primeiro
render. BuildSection delimita cada sequência; build-agents.ts gere as filas,
medições, máscaras e progresso. O conteúdo completo continua no HTML do servidor,
visível por defeito, com um único h1. Os overlays são decorativos e não recebem
cliques. Movimento reduzido e recuperação de erros repõem o estado final.

Desktop: 4 Layout, 6 Texto, 4 Cards, 3 Imagem, 2 Paleta e 1 Revisão. No telemóvel:
1 Layout, 3 Texto e um de cada outro papel. Só uma secção usa os agentes de cada
vez. Cada agente desloca-se antes de trabalhar, tem uma fila exclusiva, mostra
a etiqueta só enquanto trabalha e continua a mover-se suavemente quando ocioso.

Por bloco, Layout desenha a moldura azul; Texto, Cards e Imagem montam o conteúdo
em paralelo; Paleta aplica as cores finais; Revisão fecha a moldura. A escrita
mede grafemas com Intl.Segmenter e Range e revela apenas a pintura com clip-path.
Os nós de texto e os nomes acessíveis permanecem completos. Não há clones nem
centenas de spans para representar letras. As medições ficam fora do ciclo de
animação. Resize volta a medir sem remontar o conteúdo.

Os cursores decorativos não fazem parte do HTML inicial. São criados em lote
quando a área arranca e removidos na conclusão. Só são criados os oito cursores
necessários no telemóvel, ou vinte no desktop. As caixas e as posições do texto
são medidas quando o bloco vai começar, evitando trabalho nos blocos por ver.

O arranque exige metade da secção ou da altura útil do ecrã, se a secção for
mais alta. Cada bloco também espera por visibilidade. Scroll rápido e âncoras
pausam e retomam a partir do mesmo ponto. Trabalho fora do ecrã não retém os
agentes: a secção seguinte pode avançar, ficando os blocos por ver pendentes.
Entre áreas elegíveis, recebe prioridade a maior fracção visível, com uma
margem para evitar alternâncias durante pequenos movimentos de scroll.

No telemóvel, cada card tem um relógio próprio, pausado quando fica fora do ecrã,
e termina em cerca de quatro segundos de execução. A escrita de cards longos é
acelerada para caber nesse orçamento. As filas priorizam os cards visíveis e
a revisão usa o relógio do card, sem esperar pelo resto da secção. Todas as fases
continuam a ser executadas pelos seus agentes; não há timeout para concluir
cards invisíveis. Os outros blocos mantêm o ritmo aprovado na Task 13.

A barra mostra 20 agentes ou 8 agentes e o total de camadas efectivamente
concluídas em todas as secções e no footer. Os textos e as quantidades vêm de
profile.buildControls. Saltar conclui a secção actual; Saltar tudo conclui a
página; Rever rearma as filas na posição actual, sem apagar o formulário.
Usar um controlo revela esse bloco para manter cliques, foco e validação disponíveis.

Para testar, executar npm run build e npm start e abrir a página em 360, 768 e
1440 px. Fazer scroll lento, interromper um card com scroll rápido e voltar a ele;
seguir as seis âncoras; testar Saltar, Saltar tudo e Rever; confirmar a frase do
footer, um só h1, ausência de deslocação horizontal e formulário preservado.
Repetir com movimento reduzido e JavaScript desactivado. No telemóvel, confirmar
que cada card visível termina em cerca de quatro segundos e que os cards ainda
fora do ecrã ficam pendentes sem bloquear as secções seguintes.

Os contactos WhatsApp não têm um campo de texto com o número em profile.ts.
O número existe apenas no URL fornecido e o contacto é apresentado como botão.
Não guardar segredos no repositório. Os ficheiros de ambiente estão excluídos
pelo .gitignore; .env.example documenta apenas a configuração pública.

### Validação e Lighthouse da Task 14

Testes locais em Edge headless, a 360, 768 e 1440 px: scroll lento e rápido,
as seis âncoras, Saltar local, Saltar tudo e Rever passaram. O formulário foi
preservado; houve zero erros de consola, zero deslocação horizontal, CLS 0 e
zero violações na auditoria A/AA. O footer arrancou com blocos de Formação e
Ferramentas ainda pendentes. Movimento reduzido e HTML sem JS ficaram completos.

Na última execução, os quatro projetos, a licenciatura e o grupo de serviços
móveis terminaram entre 3,78 e 3,80 s de trabalho visível por card.
A validação num telemóvel físico continua pendente.

Lighthouse 13.9.1 em Chrome headless, sobre a versão de produção local em
http://127.0.0.1:3100/, perfil mobile de 412×823 px e throttling simulado:

| Categoria | Valor medido |
| --- | ---: |
| Performance | 72 |
| Acessibilidade | 100 |
| Boas práticas | 100 |
| SEO | 100 |

FCP e LCP: aproximadamente 1,6 s; TBT: 1,46 s; CLS: 0; Speed Index: 3,7 s.
A primeira medição desta task deu 77 em Performance e 100 nas restantes
categorias. A medição final acima não atinge o objectivo anterior de 90 em
Performance: continua pendente reduzir o bloqueio de JavaScript no arranque.
Os valores são locais e não representam um teste em telemóvel físico ou deploy.

Os relatórios HTML/JSON e a verificação dos cenários ficaram nos artefactos
locais desta conversa, com os nomes task14-lighthouse-mobile-final.report.html,
task14-lighthouse-mobile-final.report.json e task14-verificacao.json.

## Task 15 — foto, fontes e imagens

A foto original tem canal alfa, com transparência efectiva, e mantém-se intacta.
O retrato passa de 152–224 px para aproximadamente 182–269 px, com fundo
transparente e object-fit contain, sem cortar a cabeça. As fontes next/font são
Plus Jakarta Sans nos títulos, Figtree nos parágrafos e Geist na interface.

Os cinco ficheiros têm formato JPEG e extensão .jpeg. OneHealth usa
onehealthmobile.jpeg abaixo de 768 px e onehealth.jpeg nos restantes ecrãs.
Gestão académica usa gestaoescolar.jpeg; Hotelaria usa hotelaria.jpeg; Ahifambi
usa ahifambi.jpeg. Os caminhos, dimensões, alt e a legenda «Conceito visual»
estão em profile.ts. As imagens mantêm as cores e a proporção originais,
sem cortar texto. O motor de agentes mantém-se intacto.

## Task 16 — regiões e formatos

As cinco imagens foram abertas e mapeadas em profile.ts: nove regiões no
OneHealth web, nove no mobile, nove em Gestão académica, oito em Hotelaria e
nove no Ahifambi. As coordenadas são percentagens do JPEG original e correspondem
a marcas, títulos, painéis, dispositivos, mapas, gráficos e áreas de fundo.

image-regions.ts cria recortes decorativos do mesmo ficheiro optimizado. A fila
Imagem desenha cada caixa azul e revela o recorte por clip-path. As caixas vivem
no overlay exterior, preservando o azul durante a fase cinzenta do card. Cada
região concluída conta como uma camada real. No fim, reaparece a imagem completa
e são removidos os recortes. Os originais e os alt permanecem no HTML.

format-cycle.ts alterna as duas versões do OneHealth após a construção: cerca
de três segundos em web, três em mobile, com redimensionamento e crossfade,
sem recortar o conteúdo. Três cursores agarram cantos da moldura; só trabalham
quando a construção principal liberta os agentes. A altura máxima fica reservada
no HTML. Fora do ecrã ou com a página em segundo plano, o ciclo pausa. Resize
recalcula a moldura. Saltar apresenta as imagens completas paradas; Rever rearma.
Com movimento reduzido ou sem JS, as duas versões ficam paradas e visíveis.
O ciclo usa cópias decorativas; as imagens originais conservam as suas posições.
Ao mudar a preferência de movimento, as cópias são retiradas sem reposicionar
as imagens originais.

O grayscale da foto foi removido do CSS e a fase Paleta não aplica filtros ao
retrato. O estado final e Saltar restauram os estilos originais. Não são usados
gradientes, misturas ou máscaras finais sobre o rosto. public/foto.png não é
processado nem modificado. As medições Lighthouse da Task 14 são históricas;
esta task valida o comportamento visual, lint e build, sem nova medição Lighthouse.

Validação da Task 16 em produção local, Edge headless, a 360, 768 e 1440 px:
construção dos cinco mapas (9/9/9/8/9 regiões), três cursores na transição,
web/mobile/web, pausa e retoma fora do ecrã, movimento reduzido e HTML sem JS.
Não foram observados erros na consola, overflow horizontal ou saltos de layout
(CLS 0 nos três tamanhos, incluindo a mudança para movimento reduzido).
O percentil 95 dos intervalos entre frames foi 17,2/17,0/17,0 ms respectivamente;
esta medição local não substitui validação num telemóvel físico.

O retrato final e após Saltar coincidiu píxel a píxel com a referência sem
filtros. O SHA-256 de public/foto.png permaneceu igual antes e depois da task.
Saltar local, Saltar tudo e Rever limparam os recortes e os cursores; um erro
simulado a meio da construção repôs as oito áreas completas. O card OneHealth
terminou em 3,78 s de trabalho visível no teste móvel.
Para repetir manualmente: `npm run build`, `npm run start`, abrir Projetos,
observar a construção e o ciclo, sair e voltar com scroll, experimentar Saltar,
Rever e movimento reduzido. `npm run lint` e `npm run build` passaram.
O relatório e capturas locais têm o prefixo task16 nos artefactos desta conversa.

## Task 17 — Sobre, OneHealth e Hero

Sobre usa a nova apresentação e os três destaques fornecidos, todos em
profile.ts. O parágrafo do Hero é composto por segmentos tipados; o mesmo
texto alimenta os metadados. O nome mantém a grafia Abdull Camall, a branco,
negrito e sublinhado a vermelho. A formação fica a vermelho e semibold, com
o restante parágrafo a cinzento. O motor preserva estas cores durante a escrita
letra a letra, sem substituir os nós de texto originais.

A área do OneHealth reserva uma altura de 9/16 da sua largura, igual nos dois
estados. A moldura web ocupa toda a largura; a mobile usa a largura calculada
pela proporção do JPEG vertical e fica centrada. Só largura e centragem são
animadas. Os três cursores acompanham os cantos, e object-fit contain conserva
as imagens completas. Saltar e movimento reduzido mostram ambas paradas.

Lint e build passaram. Verificação em Edge headless, produção local, a 360 e
1440 px: destaques durante a escrita, Saltar local e global, movimento reduzido,
ciclo completo web/mobile/web e os três destaques de Sobre. A variação de altura
da moldura, do card e da página foi 0 px durante o ciclo; CLS 0 nos dois tamanhos.
Capturas e relatório local usam o prefixo task17. Para repetir: npm run dev,
abrir Hero, Projetos e Sobre, usar Saltar/Rever e activar movimento reduzido.
Validação num telemóvel físico continua pendente. Sem push nem deploy.

## Task 18 — intro e logo do header

A intro apresenta o ponto e a haste de «!», a rotação sobre o ponto, Abdull e
Camall, e a passagem de PORTFÓLIO para o SVG do Hero. A timeline GSAP dura 4,5 s
e anima apenas transform e opacity. O bootstrap inline no head verifica âncora,
movimento reduzido e sessionStorage antes da primeira pintura; sem JavaScript,
não activa qualquer ocultação. Não foram alteradas as regras da CSP.

Saltar funciona desde o HTML inicial, incluindo antes da hidratação. A intro
restaura foco e interacção e termina também ao mudar a preferência de movimento,
a âncora ou as dimensões do ecrã. Um erro nos scripts ou um limite de segurança
de 12 s liberta o HTML completo. sessionStorage usa try/catch: se o browser
bloquear o armazenamento, a intro continua a funcionar, mas uma recarga pode
voltar a mostrá-la. Rever não a repete.

Depois da intro, o logo usa Layout, Texto, Paleta e Revisão, antes do Hero.
Apenas o conteúdo interior do link recebe as máscaras visuais; a área clicável
e o nome acessível mantêm-se. As quatro camadas somam-se ao progresso real,
que passa a 310. Rever rearma o logo e as secções, sem regressar à intro.

Lint e build passaram. Testes em Edge headless, produção local, a 360 e 1440 px:
intro medida em 4,481 e 4,515 s; sem flash do site, CLS 0 e sem erros na consola.
A passagem do SVG para o Hero ficou alinhada a menos de 0,03 px no último frame
medido. Confirmados logo antes do Hero, link clicável durante a escrita, contagem
das quatro camadas, Saltar pelo teclado, recarga na mesma sessão e Rever.
Passaram também âncoras, movimento reduzido, HTML sem JS, storage bloqueado,
mudança de movimento/âncora/viewport, bundles em falha e Saltar antes da hidratação
com bundles pendentes. Relatório e capturas locais: prefixo task18 nos artefactos.

Para testar: npm run dev; abrir / numa sessão nova e observar intro, logo e Hero.
Recarregar ou usar Rever não deve repetir a intro. Para voltar a vê-la, limpar
a chave portfolio:intro:v1 de sessionStorage ou abrir uma janela privada nova.
Experimentar também /#projetos, movimento reduzido e JavaScript desactivado.
Validação num telemóvel físico continua pendente. Sem push nem deploy.
