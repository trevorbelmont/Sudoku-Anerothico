# [SPRINT] Hidden Treasures

*Especificação de produto, arquitetura técnica e roadmap da Cripta interativa oculta no Sudoku Aneróthico PRÓ*

---

## Visão Geral

**Hidden Treasures** é uma extensão secreta e interativa construída sobre o modal de dedicatória do Sudoku Aneróthico PRÓ. Concebida como um presente vivo e em evolução contínua voltado ao público-alvo (Aneroth), a funcionalidade esconde uma camada paralela — chamada internamente de **Cripta** — por trás de um ritual discreto que começa no modo multiplayer. Para visitantes comuns, a aplicação preserva integralmente a interface e o comportamento tradicionais do jogo; para quem descobre a passagem, o modal se transforma em um portal personalizado que guarda mensagens, enigmas, links e experiências multimídia desbloqueáveis.

O projeto combina estética de descoberta críptica com engenharia limpa de frontend estático e BaaS. Em vez de embutir conteúdo sensível no código público do GitHub Pages, o cofre de presentes opera sobre o Firebase Realtime Database com criptografia executada no navegador, telemetria separada entre registros permanentes e contingentes, e uma arquitetura plugável preparada para receber desde senhas múltiplas até futuros desafios de Sudoku, mini-puzzles ou um oráculo conversacional.

---

## Usabilidade, Experiência e Logística

A experiência foi desenhada em camadas progressivas de revelação, evitando que o recurso pareça uma tela web comum e recompensando a curiosidade sem poluir a interface principal do jogo.

O botão de dedicatória no cabeçalho (`#btn-open-gift`) atua como termômetro silencioso do estado do navegador. Para visitantes exclusivamente offline que nunca completaram o ritual, o botão e o modal mantêm o visual padrão em tons de rosa e vermelho. A entrada em uma sessão multiplayer — mesmo jogando sozinho em uma sala — representa o primeiro passo obrigatório do ritual: o fundo do botão de dedicatória assume um tom **azul turquesa** sutil (semelhante à mudança cromática discreta do logo no Modo Desenvolvedor), funcionando como pista visual quase imperceptível. Ao desconectar do multiplayer sem ter concluído o ritual, o botão retorna ao visual original. Já em navegadores onde a Cripta foi desbloqueada ao menos uma vez, o botão permanece permanentemente azul turquesa mesmo offline, exibindo um pequeno ícone de presente levemente inclinado na borda direita sempre que houver tesouros ainda não abertos naquele dispositivo. Uma flag de configuração remota permite, opcionalmente, exibir esse pequeno indicador de novidade já durante o multiplayer para sinalizar que há algo escondido aguardando descoberta.

Dentro do modal de dedicatória (`#modal-gift`), a seleção de texto é desabilitada por padrão (`user-select: none`) para reforçar o acabamento de aplicativo nativo — mantendo seleção apenas em eventuais campos de entrada explícitos — e a tecla `Esc` passa a funcionar como atalho de fechamento ao lado do botão *Guardar no Coração*. Em navegadores que ainda não passaram pelo portal, todo o modal segue o esquema rosa padrão. Em navegadores já desbloqueados, os detalhes em rosa escuro (moldura, botões e assinatura) assumem permanentemente a paleta azul turquesa, enquanto o círculo do coração pulsante permanece no tom rosa escuro em repouso.

### Passo a passo do ritual e a experiência na Cripta

A primeira entrada na Cripta exige, por decisão de produto, que o navegador esteja em uma sessão multiplayer ativa. O cliente registra internamente que já houve passagem pelo multiplayer, garantindo que exista um apelido (*nick*) associado ao dispositivo para o registro permanente da descoberta.

* **Ativação da escuta:** com o modal de dedicatória aberto, o usuário clica **7 vezes rápidas** sobre o coração pulsante. O fundo do coração muda para azul turquesa e sua pulsação aumenta de amplitude, sinalizando que o portal está ouvindo. Repetir 7 cliques, fechar o modal (`Esc` ou botão) ou sair da página encerra a escuta e devolve o coração ao estado de repouso.
* **Entrada no Desktop e no Mobile:** no computador, o modo de escuta já captura o teclado físico em segundo plano, aguardando a resposta da pergunta implícita (*"Who art thou?"* — por exemplo, um sufixo secreto seguido de `Enter`). Em navegadores que nunca concluíram o ritual, nenhuma pergunta aparece na tela; após o primeiro desbloqueio naquele navegador, a pergunta passa a poder ser exibida explicitamente. No celular, um *long-press* sobre o coração azul dispara uma animação em que o coração incha enquanto pulsa (efeito visual também mantido no desktop, porém sem teclado virtual) e invoca o teclado nativo do aparelho sem exibir caixa de texto visível.
* **Validação de identidade e passe:** se a resposta bater mas não houver um apelido válido associado (caso extremo de sessão sem identificação), a entrada é negada com um toast bem-humorado orientando o visitante anônimo a voltar identificado no multiplayer. Com o passe válido e o apelido presente, o navegador grava o desbloqueio permanente no `localStorage`, registra a descoberta na telemetria e abre a Cripta.
* **Vitrine de presentes e abertura:** ao entrar na Cripta, a interface abandona a estética do Sudoku para uma ambientação própria (inicialmente um tema escuro/críptico renderizado na mesma página, mantendo a fluidez da SPA). Na base do modal — ou ocupando o rodapé da tela quando o viewport exigir mais respiro — surge uma fileira horizontal única de presentes clicáveis em SVG, acumulados da esquerda para a direita. No celular o carrossel desliza por toque; no desktop a rolagem vertical do mouse sobre a faixa move os presentes horizontalmente. Cada presente tem cores próprias configuráveis; enquanto fechado, exibe tampa fechada e um brilho suave ao fundo; depois de aberto naquele navegador, mantém sua cor, perde o brilho de fundo e passa a exibir a tampa entreaberta.
* **Cena de revelação:** cada presente pode ter um enigma independente (com opção de exibir ou ocultar a pergunta, mesmo após o portal desbloqueado) e aceitar uma ou várias senhas, além de uma senha mestre global. Ao acertar a chave, a tampa do SVG se abre, confetes explodem em tela e o interior da caixa cresce em direção à câmera — simulando a entrada do observador dentro do presente — até revelar a cena do conteúdo: texto longo, layout colorido com CSS animado, link externo, desenho ou mídia.

### Logística de autoria, telemetria e retenção

A administração de novos tesouros dispensa edição manual de criptografia: um script utilitário local gera o pacote JSON de cada presente com suas cores, regras de exibição de pergunta, múltiplas senhas e conteúdo cifrado, pronto para ser gravado no Firebase.

No lado da observabilidade, o sistema separa estritamente o que é memória permanente do que é rastro temporário. Os registros **permanentes** guardam o apelido associado ao navegador (vinculado ao identificador único persistente do dispositivo), a data e hora em PT-BR (`America/Sao_Paulo`) da descoberta inicial, os metadados fornecidos pelo navegador naquele momento (sistema operacional, navegador, idioma, fuso horário e tipo de conexão, sem coleta de IP), o histórico de último acesso e desconexão da Cripta e, para cada presente destrancado, a data da primeira abertura, a última visualização e o contador incremental de visualizações. Os registros **contingentes** guardam eventos de início de ritual (os 7 cliques, mesmo acidentais) e as tentativas de resposta — incluindo o texto digitado apenas quando há erro, preservando o lado divertido de acompanhar os palpites sem jamais gravar senhas corretas em texto puro. Esses dados contingentes ficam isolados por data para serem limpos periodicamente por uma rotina dedicada, sem tocar nos registros permanentes.

---

## Horizonte de Expansão

A primeira entrega prioriza estabilidade, clima visual e desacoplamento para que a Cripta possa crescer em ciclos futuros sem reescrever o núcleo:

* **Novos tipos de chave (*Gates*):** além de senhas textuais, o contrato suportará presentes destrancados ao vencer uma instância específica de Sudoku (carregada direto no tabuleiro), resolver mini-puzzles programados em JavaScript ou atingir *milestones* de uso (como completar um número definido de partidas para liberar uma pista).
* **Sentinela Esfinge com LLM:** a validação de enigmas abertos poderá se conectar a um endpoint REST integrado ao Google AI Studio ou outro provedor de LLM, configurado com personalidade bem-humorada de guardião e um conjunto curado de referências não sensíveis sobre o universo de Aneroth, decidindo de forma conversacional quando liberar um tesouro.
* **Avatar animado e voz:** evolução do guardião para um avatar expressivo com animações leves (CSS/SVG/Lottie) e síntese de voz ou clipes de áudio reagindo às respostas e descobertas.
* **Imersão visual e Cripta 3D:** transição progressiva do tema escuro em DOM na mesma página para cenários dedicados mais ricos ou uma Cripta tridimensional interativa (Three.js/WebGL), mantendo o mesmo cofre de dados por trás.
* **Notificações de novos presentes:** envio opcional de alertas por e-mail via Google Apps Script (`MailApp.sendEmail`) para uma lista configurada de destinatários sempre que um novo presente for publicado, podendo futuramente respeitar uma preferência *opt-in* acionada dentro da própria Cripta.

---

## Breakdown Técnico e Diretrizes de Implementação

A implementação segue os padrões já consolidados no Sudoku Aneróthico PRÓ: Vanilla JavaScript sem frameworks pesados, CSS nativo com variáveis customizadas, `canvas-confetti` já carregado em `index.html`, Firebase Realtime Database via `window.firebaseDB` e suíte de testes em Jest.

### Modularização e baixo acoplamento

Toda a lógica nova deve residir em módulos próprios, tocando nos arquivos existentes apenas nos pontos estritamente necessários de integração. Recomenda-se dividir a responsabilidade em dois arquivos principais:

* `js/services/crypt-service.js`: encapsula a persistência no `localStorage` (estado de desbloqueio, presença prévia em multiplayer, presentes abertos), a camada criptográfica via Web Crypto API, a leitura do cofre no RTDB, o envio de telemetria *write-only* e os registros extensíveis de *Gates* e *Renderers*.
* `js/ui/gift-portal.js`: controla o estado visual do botão `#btn-open-gift`, a máquina de estados do ritual (7 cliques, temporizador de janela, *long-press*), o input invisível do mobile, a transição de tema da Cripta, o carrossel horizontal de SVGs e a animação de abertura da caixa.

Os pontos de contato com o restante da aplicação ficam restritos a incluir os scripts em `index.html`, adicionar as regras de estilo em `css/app.css`, registrar o fechamento por `Esc` e a atualização do botão quando o estado multiplayer muda em `js/ui/app-events.js` e `js/network/multiplayer-service.js`, além de reaproveitar `collectClientMetadata()` e `STORAGE_KEYS.PLAYER_ID` / `MP_PLAYER_NAME`.

### Entrada mobile, long-press e captura de teclado

Navegadores móveis (em especial Safari no iOS e Chrome no Android) bloqueiam a abertura do teclado virtual se `.focus()` for chamado dentro de um `setTimeout`. Por isso, a mecânica de *long-press* no coração azul deve iniciar a animação de dilatação no `pointerdown`, medir o tempo decorrido e chamar `hiddenInput.focus()` de forma **síncrona** dentro do evento `pointerup` ou `touchend` caso o toque tenha durado pelo menos ~450 ms.

O `<input>` oculto deve ficar fora do fluxo visual (`opacity: 0; position: fixed; pointer-events: none;`) com `font-size: 16px` explícito para evitar o zoom automático do iOS ao focar. No Android, teclados virtuais com autocorreção frequentemente emitem `e.key === 'Unidentified'` no `keydown`; portanto, a leitura no mobile deve escutar o evento `input` do campo oculto, enquanto no desktop o `keydown` global mantém um buffer deslizante de caracteres (sufixo) encerrado por `Enter`, sem exigir foco visível.

### SVGs parametrizáveis, carrossel e animação de mergulho

O uso de **SVG inline** controlado por CSS Custom Properties (`--gift-box`, `--gift-ribbon`, `--gift-glow`) elimina dependência de GIFs ou PNGs pesados, preserva nitidez em qualquer resolução e permite que cada presente no Firebase defina sua própria paleta. O SVG deve separar semanticamente as camadas de caixa, tampa, laço e aura de fundo: presentes fechados exibem a aura e uma oscilação sutil; presentes abertos mantêm as cores da caixa e do laço, desligam a aura e rotacionam/elevam a tampa em repouso.

O carrossel horizontal usa `display: flex`, `overflow-x: auto` e `scroll-snap-type: x proximity` em linha única, com um listener de `wheel` no desktop convertendo `deltaY` em `scrollLeft`. A animação de abertura combina `perspective` e `transform: scale()` + `opacity` (composição acelerada por GPU) sincronizada com um disparo de `canvas-confetti`, respeitando `prefers-reduced-motion` com uma transição direta suave quando ativado no sistema operacional.

### Contratos plugáveis (Gates e Renderers)

Para evitar retrabalho nas expansões futuras, o código nunca acopla a interface a um único tipo de validação ou de conteúdo. Um mapa `CRYPT_GATES` resolve a verificação por tipo (`password_hash` na v1, pronto para `sudoku_instance`, `mini_puzzle` e `oracle_llm`), enquanto `CRYPT_RENDERERS` resolve a renderização da cena aberta (`rich_card` com suporte a HTML seguro/sanitizado ou blocos declarativos + tema CSS próprio, e `link` na v1; pronto para `media` e `custom_scene`).

### Segurança e criptografia em hospedagem estática

Como o site é publicado no GitHub Pages, colocar arquivos de mensagem no `.gitignore` os excluiria do deploy, e injetar segredos em tempo de build deixaria o texto legível no DevTools. A solução segura e sem custo de servidor usa a **Web Crypto API** (`crypto.subtle`) nativa do navegador:

* As respostas aceitas passam por normalização (trim, lowercase e remoção opcional de acentos) antes de gerar `SHA-256`, evitando exposição de senhas em texto puro.
* Para o conteúdo dos presentes, adota-se **criptografia em envelope (AES-GCM + PBKDF2)**: o conteúdo do presente é cifrado uma única vez com uma chave aleatória (DEK), e cada senha válida — incluindo a senha mestre — cifra apenas uma cópia minúscula dessa DEK. Isso permite múltiplas respostas diferentes e senha mestre abrirem o mesmo presente sem duplicar o texto cifrado e garantindo que, mesmo com leitura pública do nó do cofre no RTDB, o conteúdo permaneça matematicamente ilegível sem a chave correta.

### Modelagem no Firebase RTDB, Security Rules e limpeza no GAS

A árvore de dados no Realtime Database é dividida em dois nós independentes com políticas opostas em `backend/config/database.rules.json`:

* `/crypt_vault`: `.read: true` e `.write: false`. Editado exclusivamente pelo autor (via Console ou script administrativo usando `FIREBASE_SECRET`). Guarda `config` (hashes do passe inicial, senha mestre, flags visuais como exibição do minipresente no multiplayer) e `gifts/{giftId}` (ordem, paleta SVG, `showPrompt`, pergunta, gate e payload em envelope AES-GCM).
* `/crypt_telemetry`: `.read: false` e `.write: true` (modelo *drop-box* somente-escrita para o cliente, protegido por regras `.validate` de formato e tamanho de string). Subdivide-se em `permanent/visitors/{visitorId}` (nick, descoberta, metadados iniciais, último acesso/desconexão, contagem), `permanent/gifts/{giftId}/{visitorId}` (desbloqueio, última visualização, contagem) e `contingent/attempts/{YYYY-MM-DD}/{pushId}` (timestamp em PT-BR, alvo, entrada errada e resultado).

Agrupar tentativas por data (`YYYY-MM-DD`) permite que um job `crypt_cleaner` no `master_orchestrator.js` (habilitado via `backend/config/jobs-orchestrator.json`) remova nós contingentes vencidos em uma única operação por dia expirado, mantendo `permanent/` intocado e preservando o orçamento da camada gratuita.

### Ferramenta local de autoria

Um script utilitário Node.js (ex.: `backend/crypt-author.mjs`) rodado localmente lê um rascunho de presente (título, conteúdo, estilo, cores, `showPrompt`, lista de respostas aceitas e senha mestre), gera os hashes `SHA-256` e o envelope `AES-GCM` usando `node:crypto` (100% compatível com a Web Crypto API do navegador), e exporta o JSON pronto ou aplica diretamente em `/crypt_vault` usando as credenciais de `.environment`.

---

## Roadmap da Sprint

**Regra de governança das etapas:** toda etapa concluída deve gerar um **relatório técnico e decisional curto e objetivo** (registrando o que foi implementado, como foi feito, por que cada decisão foi tomada, resultados de validação e eventuais dívidas técnicas). Esses relatórios alimentam o acompanhamento incremental e servem de insumo direto para a consolidação final da sprint.

### E0 (Prep) — Sondagem, Contratos e Base de Trabalho

Realizar a leitura estrutural dos pontos de integração (`index.html`, `css/app.css`, `js/core/config.js`, `js/ui/app-events.js`, `js/network/multiplayer-service.js` e `backend/config/database.rules.json`), congelar o schema JSON de `/crypt_vault`, `/crypt_telemetry` e das chaves de `localStorage`, e abrir a branch dedicada da sprint a partir da `main` estável.

### E1 — Fundação Visual, Travas do Modal e Ritual de Entrada

Implementar `user-select: none` e fechamento via `Esc` no `#modal-gift`; criar a casca de `js/ui/gift-portal.js` com a coloração azul turquesa condicional no botão `#btn-open-gift` (multiplayer ativo vs. navegador desbloqueado), o indicador sutil de presente na borda direita, a máquina de estados dos 7 cliques no coração pulsante (liga/desliga escuta), a animação de *long-press* com abertura síncrona do teclado virtual no mobile, o buffer de teclado no desktop e a trava obrigatória de sessão multiplayer + apelido válido com toast informativo para visitantes sem identificação.

### E2 — Criptografia Client-Side, Motor Plugável e Gerador de Presentes

Criar `js/services/crypt-service.js` com normalização de entradas, validação `SHA-256` (múltiplas senhas + senha mestre), decifragem em envelope `AES-GCM`/`PBKDF2` via Web Crypto API e os registros extensíveis `CRYPT_GATES` e `CRYPT_RENDERERS`. Entregar o script local Node.js para geração de JSONs de presentes cifrados e cobrir toda a camada criptográfica e de contratos com testes unitários em Jest.

### E3 — Interface da Cripta, Carrossel SVG e Cena de Abertura

Implementar a ambientação visual própria da Cripta dentro da SPA, o carrossel horizontal em linha única (arraste no touch e tradução de `wheel` no desktop), os SVGs de presentes com cores dinâmicas por item e distinção visual entre fechado (com aura) e aberto (tampa entreaberta sem aura), a animação de abertura com confetes e projeção em direção à câmera, e os renderizadores iniciais (`rich_card` estilizado/animado e `link`).

### E4 — Integração Firebase, Telemetria e Security Rules

Conectar o cliente ao `/crypt_vault` (leitura de configuração e lista de presentes) e ao `/crypt_telemetry` (gravação *write-only* de descoberta permanente, sessões/desconexão, métricas de presentes e tentativas contingentes datadas com carimbo PT-BR e `collectClientMetadata()`). Atualizar `backend/config/database.rules.json` com validações estritas para os novos nós, expandir os testes de regras no Jest e publicar as rules do RTDB via Firebase CLI.

### E5 — Job de Limpeza Contingente (GAS) e Validação Ponta a Ponta

Adicionar o job `crypt_cleaner` no backend GAS (`master_orchestrator.js` e `jobs-orchestrator.json`) para expurgo periódico de `contingent/attempts/{YYYY-MM-DD}` sem afetar `permanent/`, acompanhado de testes unitários no Jest. Executar validação manual integrada em desktop e mobile (testando *long-press*, teclado virtual, carrossel, animações e telemetria real) e rodar a suíte Jest completa.

### E6-Final — Consolidação, Documentação, Merge e Publicação

Reunir os relatórios técnicos e decisionais de `E0` a `E5` em um relatório consolidado de encerramento da sprint, atualizar a documentação do projeto (`Trivia/` e `README.md`), registrar eventuais dívidas técnicas remanescentes, realizar o merge da branch da sprint na `main` e acompanhar a esteira automatizada no GitHub Actions (`CI - Testes Automatizados` → `CD - Deploy GitHub Pages` e `CD - Deploy G-Apps Script`) até a confirmação em produção.

---

## Considerações e Deliberações em Aberto

* **Ambientação da Cripta (mesma página vs. página separada):** a diretriz atual favorece manter tudo na mesma página SPA, transformando o visual via camada dedicada em tema escuro para evitar recarregamento e preservar o estado da sessão; a definição final do grau de transformação visual da tela ocorre na etapa `E3`.
* **Visibilidade do minipresente para não iniciados:** deliberar se a flag padrão em `/crypt_vault/config` exibirá o pequeno ícone de presente na borda direita já para quem apenas ativou o multiplayer (como convite enigmático) ou exclusivamente para navegadores que já cruzaram o portal ao menos uma vez.
* **Janela de retenção dos dados contingentes:** definir o prazo exato (7, 14 ou 30 dias) em que as tentativas de ritual e de senhas permanecem em `/crypt_telemetry/contingent/attempts` antes de serem removidas pelo `crypt_cleaner`.
* **Abrangência de `user-select: none`:** avaliar após a entrega da Cripta se o bloqueio de seleção de texto permanecerá restrito ao modal de dedicatória/Cripta ou se será estendido de forma controlada para o restante do jogo.
* **Notificação por e-mail de novos presentes:** definir se o disparo via GAS (`MailApp`) entra ainda nesta sprint como comando manual do gerador de presentes ou se fica reservado para uma iteração curta pós-lançamento junto com o controle *opt-in* na Cripta.
* **Hospedagem de ativos multimídia pesados:** decidir onde armazenar eventuais imagens, áudios ou vídeos maiores de tesouros futuros (Cloud Storage for Firebase ou hospedagem externa dedicada) para não onerar o RTDB nem o pacote estático publicado no GitHub Pages.
* **Priorização das expansões pós-sprint:** definir a ordem futura entre chaves baseadas em instâncias de Sudoku, *milestones* de partidas concluídas e o protótipo da Sentinela Esfinge com LLM.