# Execução do portfólio pessoal

Trabalhar apenas no âmbito de cada task. Ao terminar, parar e esperar pela próxima instrução.

## Regras

- Texto em português (Moçambique).
- Não inventar métricas, datas, clientes, cargos, links ou resultados. O que faltar fica `TODO` no código, nunca visível no site.
- Não copiar o design de outros portfólios.
- Sem segredos no repositório.
- Não fazer push nem deploy sem autorização explícita do utilizador.
- No fim de cada task: ficheiros alterados, como testar, resultado de lint/build, TODOs e dúvidas. Parar e esperar.
- `src/content/profile.ts`, tipado, é a única fonte de conteúdo do site, incluindo os metadados. Os dados abaixo são a referência fornecida pelo utilizador; não os duplicar nos componentes.
- Campos em falta usam `null` com comentários `TODO`. Omitir esses campos na apresentação; nunca mostrar `TODO` nem criar links fictícios.
- Manter Next.js com App Router, TypeScript, Tailwind CSS e ESLint.
- Aceitação: `npm run lint` e `npm run build` passam; `AGENTS.md` e `src/content/profile.ts` existem.

## Regras visuais e de apresentação — TASK 3.1

- Fundo preto em todo o site, texto branco/cinza e acento principal vermelho. A pedido do utilizador, permitir laranja pontual em palavras de algumas etiquetas de secção, com token próprio `--label-accent`.
- Retirar o verde-água e o âmbar dos tokens, componentes e ilustrações.
- Azul reservado à fase wireframe, com tokens próprios `--wireframe-*`, sem aplicação ao estado final.
- Usar GSAP e `data-build`. A Task 13 foi aprovada e a Task 14 aplica o mesmo motor de agentes a todas as secções e ao footer, incluindo «Why not me?». «Rever» rearma sem remontar o conteúdo.
- Usar o mesmo motor em todo o site, com 20 agentes no desktop e 8 no telemóvel. Scroll rápido e âncoras pausam e retomam; não concluem blocos automaticamente.
- Manter apenas uma secção activa de cada vez, overlays sem interação, «Saltar» local, «Saltar tudo» e «Rever».
- Manter «Saltar» por secção e estado final imediato com movimento reduzido.
- Manter o conteúdo no HTML do servidor e visível por defeito. Limpar timelines e observadores no unmount; no resize, actualizar as medidas sem bloquear cliques nem alterar o layout.
- No Hero, a palavra gigante «PORTFÓLIO» é vermelha e decorativa (`aria-hidden="true"`), com `public/foto.png` centrada à frente dela. O título continua a ser o único `h1`.
- Manter o título e a apresentação legíveis, sem sobreposição com a composição decorativa, incluindo a 360 px.
- Se a foto não existir ou falhar, apresentar as iniciais `AC` no mesmo espaço.
- O projeto principal de saúde chama-se **OneHealth**. Manter offline-first e deploy completo no Azure como destaques.
- Contacto por WhatsApp apenas como botão, sem número de telefone em texto, etiquetas ou nomes acessíveis. O número só integra o URL fornecido.
- Todos os textos, nomes e contactos continuam a vir de `src/content/profile.ts`.
- No card do Ahifambi, mostrar o contexto autorizado abaixo e o papel «Pentest web», sem vulnerabilidades, endpoints, capturas ou resultados.
- Na Task 15, usar os JPEG fornecidos em `public/projects/`, com proporção preservada e legenda «Conceito visual»; não inventar links de demo ou repositório. As cores próprias destes ficheiros são preservadas.

## Conteúdo e layout

- Ordem: Hero, Projetos, Sobre, Formação e Especialidade, Serviços e Ferramentas, Percurso, Contacto.
- As tarefas de conteúdo e layout mantêm o motor intacto; tarefas de animação alteram apenas o âmbito expressamente pedido.
- No Hero, usar «com formação em curso em Engenharia Informática e de Telecomunicações» na apresentação.
- Projetos: apresentar descrição, papel quando fornecido e tags. Não inventar papéis nem tecnologias em falta; as tags de contexto não são tecnologias.
- Formação e Especialidade: licenciatura em curso, período e previsão abaixo, certificações só com os nomes e especialidades fornecidas. Não indicar universidade.
- Serviços e Ferramentas: serviços fornecidos e skills agrupadas em Frontend, Mobile, Backend, Bases de dados, DevOps e Cloud, derivadas apenas da stack existente.
- Sobre mantém a apresentação pessoal; certificações passam para Formação e a stack para Serviços e Ferramentas, sem duplicação no Percurso.
- Cada uma das seis secções tem etiqueta pequena «01 / Projetos» a «06 / Contacto» e um `h2` grande com duas linhas, sendo a segunda vermelha. Os pares de texto fornecidos estão tipados em `profile.ts`; o Hero mantém o único `h1`.
- As etiquetas são Projetos, Sobre, Formação, Ferramentas, Percurso e Contacto. Aplicar laranja apenas a algumas palavras dessas etiquetas, sem o espalhar pelo restante layout.
- Acrescentar «Why not me?» ao footer em destaque discreto, com `lang="en"`, sem criar outro heading.

## Task 13 — protótipo de agentes no Hero e em Projetos

- A Task 13 foi aprovada explicitamente pelo utilizador, que autorizou a extensão na Task 14.
- Desktop: 20 agentes — Layout (4), Texto (6), Cards (4), Imagem (3), Paleta (2), Revisão (1). Telemóvel: 8 — Layout (1), Texto (3), Cards (1), Imagem (1), Paleta (1), Revisão (1).
- Cada agente tem uma fila exclusiva. Primeiro desloca-se, depois trabalha; a sua etiqueta curta aparece apenas durante o trabalho. Os ociosos movem-se suavemente.
- Por bloco: Layout desenha a caixa azul de canto a canto; Texto, Cards e Imagem trabalham em paralelo; Paleta aplica as cores finais; Revisão percorre o bloco e fecha a caixa. Blocos diferentes podem avançar em paralelo.
- Texto visual letra a letra, cerca de 60 ms por letra nos títulos e 15 ms nos parágrafos. Manter o texto completo no HTML e na árvore de acessibilidade; não substituir nem duplicar texto para leitores de ecrã.
- Ritmo nominal de 5–8 s por secção. Pausas e espera por blocos ainda fora do ecrã prolongam o tempo de relógio, especialmente na grelha vertical móvel; não usar um timeout para concluir blocos por ver.
- Começar quando metade da secção ou do ecrã útil, para secções mais altas, estiver visível. Cada bloco também espera por visibilidade. Ao sair, pausar; ao voltar, continuar sem recomeçar ou concluir por scroll rápido/âncora.
- Reservar todo o espaço no HTML, sem saltos de layout. Movimento reduzido ou falha de JS apresenta o conteúdo completo. Usar apenas máscaras visuais, sem ocultar o conteúdo dos leitores de ecrã.
- A barra mostra «20 agentes · x/y camadas» ou «8 agentes · x/y camadas». Contar camadas efectivamente concluídas pelo motor; «Saltar» é uma conclusão explícita do utilizador.
- Todos os nomes de papéis e textos dos controlos vêm de `profile.ts`. Limpar filas, tweens, timelines, observadores e listeners ao desmontar ou rever.

## Task 14 — extensão e ritmo móvel

- Aplicar o motor aprovado a Sobre, Formação e Especialidade, Serviços e Ferramentas, Percurso, Contacto e footer, incluindo «Why not me?», preservando `lang="en"` e um só `h1`.
- No telemóvel, cada card começa apenas quando visível e tem um orçamento próprio de cerca de 4 s. Acelerar a escrita de cards longos para cumprir esse ritmo, sem saltar papéis nem substituir o texto original.
- As filas dão prioridade ao trabalho visível dos cards móveis. Pausas fora do ecrã não consomem o orçamento do card.
- Secções longas libertam os agentes quando o trabalho visível termina; blocos fora do ecrã ficam pendentes sem bloquear a secção seguinte ou o footer. «Saltar» e «Saltar tudo» continuam disponíveis.
- Entre áreas elegíveis, dar prioridade à maior fracção visível, com uma margem que evite alternâncias em pequenos movimentos de scroll.
- O progresso global soma camadas reais de todas as secções e do footer. «Rever» preserva o formulário.
- Validar 360, 768 e 1440 px com scroll lento/rápido, âncoras, «Saltar», «Rever», movimento reduzido e HTML sem JS; correr lint, build e Lighthouse e apresentar os valores medidos.
- Sem deploy nem push.

## Dados fornecidos

### Task 18 — intro e construção do logo

- Intro num ecrã preto: ponto e haste vermelhos caem e formam «!»; a haste roda sobre o ponto para mostrar «Abdull» à esquerda e depois «Camall» à direita, mantendo ambos; regressa ao centro, apaga e dá lugar a «PORTFÓLIO», que transita para a palavra do Hero.
- Usar apenas transform e opacity na intro, com duração nominal de 4,5 s e «Saltar» visível desde o início. Todo o texto vem de `profile.ts`.
- Mostrar a intro uma vez por sessão, usando sessionStorage com try/catch. Não mostrar com âncora no URL ou movimento reduzido. «Rever» rearma a construção, sem repetir a intro.
- Activar a protecção antes da primeira pintura; sem JS, o HTML continua completo e visível. Falhas de scripts e um temporizador de segurança libertam o conteúdo. Saltar funciona também antes da hidratação. Restaurar foco e interacção, limpar listeners e timeline.
- O logo «>_Abdull Camall» usa o motor partilhado, antes do Hero, com Layout, Texto, Paleta e Revisão: quatro camadas reais no contador. Animar apenas o conteúdo interior, mantendo toda a área do link clicável e o nome acessível.
- O header integra a mesma experiência de construção. «Rever» volta a construir o logo e as secções; não repete a intro. Preservar o comportamento das outras secções.

### Task 17 — Sobre, moldura e destaques

- Sobre mantém o título «Do cabo de rede ao ecrã do utilizador.» e usa a apresentação sobre desenvolvimento de ponta a ponta fornecida nesta task, com três destaques: Desenvolvimento de software, Arquitetura e Cibersegurança. Todo o conteúdo vem de `profile.ts`.
- OneHealth tem uma moldura de altura constante para cada viewport. Na alternância, mudar apenas largura e centragem: web ocupa toda a largura e mobile usa a proporção original, com `object-fit: contain`. Os três cursores acompanham os cantos; o card e a página não mudam de altura.
- No parágrafo do Hero, «Abdull Camall» fica branco, negrito e sublinhado a vermelho; «Engenharia Informática e de Telecomunicações» fica a vermelho e semibold. O restante texto mantém-se cinzento. Preservar os destaques durante a escrita visual, após Saltar e com movimento reduzido.
- Manter a grafia «Abdull Camall» em todo o site e as restantes funcionalidades intactas.

### Task 16 — regiões, formatos e foto original

- Cada um dos cinco JPEG tem 8–9 regiões reais definidas em percentagens em `profile.ts`. Usar recortes do próprio ficheiro, sem gerar imagens novas.
- Agentes de Imagem desenham caixas azuis e revelam os recortes. Concluídas as regiões, repor a imagem completa e limpar cópias decorativas.
- Depois da construção, OneHealth alterna web/mobile, com três cursores nos cantos e cerca de 3 s de permanência em cada formato. Reservar a altura desde o HTML inicial; preservar proporções e todo o texto.
- A alternância usa os cursores apenas quando a construção principal está livre, pausa fora do ecrã e não bloqueia cliques. «Saltar» apresenta imagens completas paradas; «Rever» rearma a construção.
- Com movimento reduzido ou sem JS, apresentar as duas versões paradas.
- Mostrar a foto do Hero nas cores originais, sem filtros, escurecimento, mistura ou máscaras no estado final e após «Saltar». Não processar novamente `public/foto.png` nem alterar os seus bytes. A transparência mantém-se.

### Task 15 — foto, fontes e imagens

- Usar `public/foto.png` transparente, cerca de 20% maior, sem cortar a cabeça nem sobrepor texto. O ficheiro tem canal alfa e píxeis transparentes.
- `next/font`: Plus Jakarta Sans nos títulos, Figtree nos parágrafos e Geist no menu, botões e etiquetas.
- Ficheiros confirmados: `onehealth.jpeg`, `onehealthmobile.jpeg`, `gestaoescolar.jpeg`, `hotelaria.jpeg` e `ahifambi.jpeg`. A selecção por ecrã da Task 15 é substituída na Task 16 pela alternância web/mobile; com movimento reduzido ou sem JS, mostrar ambas paradas.
- Caminhos, dimensões, alt e legenda vêm de `profile.ts`. Preservar a proporção e todo o texto das imagens; não recortar nem editar os originais.

- Nome: Abdull Camall
- Local: Maputo, Moçambique
- Formação: Licenciatura em Engenharia Informática e de Telecomunicações, 2022 a 2027 (conclusão prevista em 2027). Não indicar universidade.
- Título: Engenheiro de Software e Cibersegurança
- GitHub: https://github.com/AbdullCamall-dev
- Email: abdull.camall@gmail.com
- WhatsApp: https://wa.me/258878107200 (apresentar como botão, sem número em texto)

### Stack

- Web/Mobile: Next.js, React, React Native, Tailwind
- Backend: Node.js (Express, Fastify), Python, Django REST, PHP
- Dados: MySQL, PostgreSQL, MongoDB
- DevOps: Docker, CI/CD, Azure, VPS, Vercel, Netlify, Railway
- Segurança: pentest de aplicações

### Certificações e formação

NSE 1, NSE 2, Cisco CyberOps, CCNA 1.

Especialidades: desenvolvimento web e mobile, redes, cibersegurança, DevOps.

### Serviços

Aplicações web, apps móveis offline-first, APIs e bases de dados, deploy e CI/CD, pentest de aplicações.

### Projetos

1. OneHealth: «Plataforma de saúde pensada para Moçambique, com venda de fármacos, telemedicina e testes com sensores. A app móvel foi construída para funcionar primeiro offline.» Papel: design, mobile (React Native) e todo o deploy no Azure. Destaques: offline-first e deploy completo no Azure.
2. Gestão académica: «Sistema para organizar a gestão académica de uma escola do ensino primário.» Tags: PHP, XAMPP. Papel por confirmar.
3. Hotelaria e turismo: «Plataforma para criar reservas e tratar pagamentos no setor de hotelaria e turismo.» Papel e tecnologias por confirmar.
4. Ahifambi: «Teste de intrusão autorizado à componente web de uma aplicação de gestão de transportes em Moçambique, para avaliar a sua segurança.» Papel: pentest web. Sem vulnerabilidades, resultados, endpoints ou capturas.

## Instruções geradas pelo Next.js

O bloco seguinte é mantido pela ferramenta. Consultar a documentação da versão instalada em `node_modules/next/dist/docs/` antes de alterar APIs ou configurações do Next.js.
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

