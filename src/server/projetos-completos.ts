export type Nivel = "Iniciante" | "Intermediário" | "Avançado";
export interface Passo { titulo: string; detalhe: string }
export interface Projeto {
  n: number; slug: string; nome: string; nivel: Nivel; stack: string[]; resumo: string;
  funcionalidades: string[]; guia: Passo[];
}

// nome|nível(1-3)|stack(H/HC/HCJ)|resumo|funcionalidades separadas por ;
const bruto = `
Cartão de visita digital|1|H|Página com foto, bio e links de contato.|Estrutura semântica;Foto com alt;Lista de redes sociais;Link mailto
Currículo online|1|H|Seu currículo em HTML puro e bem estruturado.|Cabeçalho com dados;Seções de experiência;Lista de habilidades;Link para PDF
Livro de receitas|1|HC|Várias páginas de receitas com navegação.|Menu entre páginas;Listas de ingredientes;Tabela nutricional;Estilo de impressão
Página de tributo|1|HC|Homenagem a uma pessoa que você admira.|Imagem de destaque;Linha do tempo;Citação em destaque;Link para saber mais
Landing page de produto|1|HC|Lançamento de um produto inventado.|Hero com chamada;Cards de benefícios;Depoimentos;FAQ com details
Formulário de inscrição|1|HC|Inscrição num evento com validação nativa.|Campos variados;Fieldsets;Validação required/pattern;Estados de foco
Página de documentação|1|HC|Documentação técnica com menu lateral fixo.|Sidebar fixa;Âncoras para seções;Blocos de código;Layout responsivo
Cardápio de cafeteria|1|HC|Menu de bebidas e doces com preços.|Seções por categoria;Preços alinhados;Fonte decorativa;Imagem de fundo
Blog pessoal estático|1|HC|Home com posts e página de artigo.|Lista de posts;Página de artigo;Tags;Rodapé
Portfólio de fotografia|1|HC|Galeria de fotos em grid.|Grid responsivo;Legendas;Hover nas imagens;Página sobre
Página de banda|1|HC|Site de banda com agenda de shows.|Hero com vídeo;Tabela de shows;Discografia;Contato
Página de ONG|1|HC|Site institucional de uma causa.|Missão;Números de impacto;Botão de doação;Parceiros
Convite de casamento|1|HC|Convite digital elegante.|Contagem de data;Local com mapa;Lista de presentes;RSVP
Página 404 criativa|1|HC|Uma página de erro divertida.|Ilustração em CSS;Mensagem;Botão de voltar;Animação leve
Página de evento tech|1|HC|Conferência com palestrantes e agenda.|Grid de palestrantes;Agenda em tabela;Ingressos;Patrocinadores
Clone da Google Home|1|HC|Recrie a página inicial do Google.|Logo centralizado;Barra de busca;Botões;Rodapé
Tabela de preços|1|HC|Três planos lado a lado.|Cards de planos;Plano destacado;Lista de recursos;Botões de assinatura
Página de produto e-commerce|1|HC|Detalhe de um produto à venda.|Galeria de imagens;Preço e parcelas;Seletor de tamanho;Avaliações
Newsletter signup|1|HC|Página de captura de e-mail.|Formulário simples;Mensagem de benefícios;Design centralizado;Mobile-first
Página de app mobile|1|HC|Divulgação de um aplicativo.|Mockup de celular;Recursos;Botões das lojas;Depoimentos
Clone de artigo de jornal|1|HC|Layout editorial de notícia.|Manchete;Colunas de texto;Imagem com legenda;Relacionadas
Página de receita única|1|HC|Uma receita detalhada e bonita.|Tempo e porções;Ingredientes;Modo de preparo;Dicas
Página de viagem|1|HC|Roteiro de viagem por dias.|Linha do tempo;Fotos;Mapa;Custos
Grade de horários|1|HC|Horário semanal estilizado.|Tabela com colspan;Cores por matéria;Responsivo;Legenda
Página "links na bio"|1|HC|Seu próprio Linktree.|Avatar;Lista de botões;Tema;Animação no hover
Calculadora|2|HCJ|Calculadora com teclado e histórico.|Grid de botões;Operações;Suporte a teclado;Histórico
Lista de tarefas|2|HCJ|To-do completo com filtros.|Adicionar e remover;Concluir;Filtros;localStorage
Quiz de perguntas|2|HCJ|Quiz com pontuação e tempo.|Perguntas em array;Temporizador;Feedback;Recorde
Relógio e cronômetro|2|HCJ|Relógio, cronômetro e timer.|Relógio ao vivo;Cronômetro;Timer regressivo;Som ao terminar
Gerador de senhas|2|HCJ|Senhas seguras configuráveis.|Tamanho ajustável;Tipos de caracteres;Força da senha;Copiar
Conversor de unidades|2|HCJ|Converta medidas, temperatura e peso.|Seleção de categoria;Conversão ao digitar;Troca de unidades;Validação
Calculadora de IMC|2|HCJ|IMC com classificação.|Formulário;Cálculo;Classificação colorida;Histórico
Jogo da velha|2|HCJ|Tic-tac-toe para dois jogadores.|Tabuleiro em grid;Alternância de jogadores;Detectar vitória;Placar
Jogo da memória|2|HCJ|Encontre os pares de cartas.|Embaralhar;Virar cartas;Comparar pares;Contador de jogadas
Pedra, papel e tesoura|2|HCJ|Contra o computador.|Escolha do jogador;Escolha aleatória;Regras;Placar
Adivinhe o número|2|HCJ|Adivinhe o número secreto.|Número aleatório;Dicas maior/menor;Tentativas;Reiniciar
Contador de palavras|2|HCJ|Analise um texto em tempo real.|Contar palavras;Contar caracteres;Tempo de leitura;Palavras frequentes
Gerador de citações|2|HCJ|Citações aleatórias.|Array de citações;Botão nova citação;Compartilhar;Animação
Paleta de cores|2|HCJ|Gere paletas aleatórias.|Gerar cores;Travar cor;Copiar hex;Salvar paletas
Galeria com lightbox|2|HCJ|Fotos que abrem ampliadas.|Grid de fotos;Modal ampliado;Navegação;Fechar com Esc
Carrossel de imagens|2|HCJ|Slider automático.|Slides;Setas;Indicadores;Autoplay
Acordeão de FAQ|2|HCJ|FAQ interativo.|Abrir e fechar;Um por vez;Ícone girando;Acessível
Menu responsivo|2|HCJ|Navbar com hambúrguer.|Menu desktop;Botão mobile;Animação;Fechar ao clicar
Modo escuro|2|HCJ|Site com alternância de tema.|Variáveis CSS;Botão toggle;Salvar escolha;Tema do sistema
Formulário multi-etapas|2|HCJ|Cadastro em etapas.|Etapas;Barra de progresso;Validação por etapa;Resumo final
Contador regressivo|2|HCJ|Contagem até uma data especial.|Escolher data;Dias/horas/min/seg;Atualização;Mensagem final
Lista de compras|2|HCJ|Compras com quantidade e total.|Adicionar item;Quantidade;Marcar comprado;Total
Calculadora de gorjeta|2|HCJ|Divida a conta entre amigos.|Valor da conta;Porcentagem;Pessoas;Resultado
Bloco de notas|2|HCJ|Notas salvas no navegador.|Criar nota;Editar;Excluir;Busca
Piano virtual|2|HCJ|Toque notas pelo teclado.|Teclas;Sons;Teclado físico;Destaque visual
Bateria virtual|2|HCJ|Drum kit com sons.|Pads;Sons;Teclas;Animação
Simulador de dado|2|HCJ|Role dados com animação.|Escolher quantidade;Animação;Soma;Histórico
Gerador de memes|2|HCJ|Texto sobre imagens.|Escolher imagem;Texto superior/inferior;Canvas;Baixar
Contador de hábitos|2|HCJ|Acompanhe hábitos diários.|Criar hábito;Marcar dia;Sequência;Salvar
Controle de gastos|2|HCJ|Receitas e despesas.|Lançamentos;Saldo;Categorias;localStorage
Sorteador|2|HCJ|Sorteie nomes ou números.|Lista de nomes;Sortear;Sem repetição;Animação
Teste de digitação|2|HCJ|Meça sua velocidade.|Texto alvo;Cronômetro;Palavras por minuto;Precisão
Pomodoro|2|HCJ|Timer de foco e pausa.|Foco 25min;Pausa;Ciclos;Notificação
Avaliação por estrelas|2|HCJ|Componente de rating.|Estrelas clicáveis;Hover;Valor;Média
Tabela ordenável|2|HCJ|Ordene e filtre dados.|Renderizar dados;Ordenar coluna;Filtro;Paginação
Painel do clima|3|HCJ|Clima atual pela API Open-Meteo.|Busca por cidade;fetch;Ícones;Previsão
Buscador do GitHub|3|HCJ|Perfil e repositórios do GitHub.|Buscar usuário;Avatar e bio;Repositórios;Erros
Catálogo de filmes|3|HCJ|Filmes de uma API pública.|Busca;Cards;Detalhes;Favoritos
Pokédex|3|HCJ|Pokémons via PokéAPI.|Lista;Busca;Detalhes;Tipos coloridos
Conversor de moedas|3|HCJ|Cotações em tempo real.|API de câmbio;Seleção de moedas;Conversão;Atualização
Busca de CEP|3|HCJ|Endereço pelo ViaCEP.|Input com máscara;fetch;Preencher campos;Erros
Notícias|3|HCJ|Feed de notícias de uma API.|Listagem;Categorias;Paginação;Carregando
Receitas por ingrediente|3|HCJ|Busque receitas via TheMealDB.|Busca;Resultados;Detalhes;Vídeo
Piadas aleatórias|3|HCJ|Piadas de uma API.|fetch;Nova piada;Categorias;Compartilhar
Galeria de cães|3|HCJ|Fotos via Dog CEO API.|Raças;Imagens;Scroll infinito;Favoritos
Kanban|3|HCJ|Quadro estilo Trello.|Colunas;Cards;Arrastar e soltar;Salvar
Carrinho de compras|3|HCJ|Loja com carrinho funcional.|Produtos;Adicionar;Quantidade;Total e frete
Chat simulado|3|HCJ|Interface de mensagens.|Lista de conversas;Enviar mensagem;Respostas automáticas;Rolagem
Editor Markdown|3|HCJ|Escreva e veja o preview.|Textarea;Conversão;Preview ao vivo;Salvar
Player de música|3|HCJ|Player com playlist.|Play/pause;Próxima;Barra de progresso;Volume
Jogo da cobrinha|3|HCJ|Snake no canvas.|Canvas;Movimento;Comida;Pontuação
Flappy clone|3|HCJ|Jogo de pular obstáculos.|Gravidade;Obstáculos;Colisão;Recorde
Breakout|3|HCJ|Quebre os tijolos.|Raquete;Bola;Tijolos;Vidas
Quiz com API|3|HCJ|Perguntas da Open Trivia DB.|Buscar perguntas;Embaralhar;Pontuar;Ranking
Calendário|3|HCJ|Calendário com eventos.|Grade do mês;Navegação;Criar evento;Salvar
Agenda de contatos|3|HCJ|CRUD de contatos.|Criar;Editar;Excluir;Busca
Mapa interativo|3|HCJ|Pontos num mapa com Leaflet.|Mapa;Marcadores;Popups;Geolocalização
Desenho em canvas|3|HCJ|App de pintura.|Pincel;Cores;Espessura;Baixar imagem
Gerador de currículo|3|HCJ|Formulário que gera currículo.|Formulário;Preview;Modelos;Imprimir PDF
Encurtador visual|3|HCJ|Interface de encurtador de links.|Input de URL;Validação;Lista de links;Copiar
Dashboard financeiro|3|HCJ|Gráficos de gastos.|Dados;Gráfico em canvas;Filtros;Resumo
Leitor de RSS|3|HCJ|Leia feeds favoritos.|Adicionar feed;Parse XML;Lista;Marcar lido
Forca|3|HCJ|Jogo da forca.|Palavra secreta;Teclado virtual;Desenho;Fim de jogo
Sudoku|3|HCJ|Sudoku jogável.|Tabuleiro;Validação;Dicas;Novo jogo
Campo minado|3|HCJ|Minesweeper clássico.|Grade;Minas aleatórias;Revelar;Bandeiras
Wordle|3|HCJ|Adivinhe a palavra em 6 tentativas.|Grade;Teclado;Cores de dica;Estatísticas
SPA com rotas|3|HCJ|Site de várias páginas sem recarregar.|Roteador por hash;Páginas;Links ativos;404
Gerenciador de estudos|3|HCJ|Planeje seus estudos.|Matérias;Sessões;Progresso;Gráfico
Site de restaurante completo|3|HCJ|Cardápio, reservas e contato.|Cardápio filtrável;Reserva;Mapa;Galeria
Loja de livros|3|HCJ|Catálogo com busca e carrinho.|Catálogo;Filtros;Carrinho;Checkout simulado
Rede social simulada|3|HCJ|Feed com posts e curtidas.|Criar post;Curtir;Comentar;Perfil
Clone do Spotify (interface)|3|HCJ|Layout de player de streaming.|Sidebar;Grid de álbuns;Barra de player;Busca
Painel administrativo|3|HCJ|Dashboard com tabelas e gráficos.|Sidebar;Cards de métricas;Tabela;Gráfico
App de enquetes|3|HCJ|Crie enquetes e vote.|Criar enquete;Votar;Resultados em barras;Salvar
Portfólio final|3|HCJ|Reúna tudo num portfólio publicado.|Sobre;Projetos via array;Tema;Contato validado
`;

const niveis = { "1": "Iniciante", "2": "Intermediário", "3": "Avançado" } as const;
const stacks: Record<string, string[]> = { H: ["HTML"], HC: ["HTML", "CSS"], HCJ: ["HTML", "CSS", "JS"] };

const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function montarGuia(nome: string, stack: string[], funcs: string[]): Passo[] {
  const temCss = stack.includes("CSS"), temJs = stack.includes("JS");
  const arquivos = ["index.html", temCss && "style.css", temJs && "app.js"].filter(Boolean).join(", ");
  return [
    { titulo: "Planeje antes de codar", detalhe: `Desenhe no papel como "${nome}" vai ficar no celular e no computador. Liste as partes da tela e o que cada uma faz.` },
    { titulo: "Crie a pasta e os arquivos", detalhe: `Crie a pasta do projeto com ${arquivos}. Abra no VS Code e instale a extensão Live Server para ver as mudanças ao vivo.` },
    { titulo: "Escreva o esqueleto HTML", detalhe: `Digite ! + Tab no VS Code para gerar a estrutura. Coloque lang="pt-BR", um <title> e ${temCss ? 'o <link rel="stylesheet" href="style.css">' : "o conteúdo no <body>"}${temJs ? ' e <script src="app.js" defer></script>' : ""}.` },
    { titulo: "Marque o conteúdo com semântica", detalhe: "Use header, main, section e footer. Coloque todo o texto real antes de estilizar — conteúdo primeiro, visual depois." },
    ...(temCss ? [{ titulo: "Defina o design system", detalhe: "Em style.css comece com *{box-sizing:border-box} e crie variáveis em :root para cores, fontes e espaçamentos. Estilize primeiro para celular (mobile-first)." }] : []),
    ...funcs.map((f) => ({
      titulo: f,
      detalhe: temJs
        ? `Implemente "${f}". Selecione os elementos com querySelector, reaja com addEventListener e atualize a tela. Teste com console.log a cada passo e veja erros no console (F12).`
        : `Implemente "${f}" com as tags e propriedades adequadas. Confira no DevTools (F12 → Elements) se a estrutura ficou como você planejou.`,
    })),
    ...(temCss ? [{ titulo: "Deixe responsivo", detalhe: "Teste em 360px, 768px e 1280px no modo dispositivo do DevTools. Use flex/grid, max-width:100% nas imagens e @media (min-width:...) para telas maiores." }] : []),
    { titulo: "Revise acessibilidade", detalhe: "Rode o Lighthouse (F12 → Lighthouse). Corrija alt de imagens, contraste, labels de formulário e navegação por teclado (Tab)." },
    { titulo: "Publique no GitHub Pages", detalhe: "git init → git add . → git commit -m \"primeira versão\" → crie o repositório no GitHub → git remote add origin URL → git push -u origin main. Depois: Settings → Pages → branch main." },
    { titulo: "Escreva o README", detalhe: "Inclua um print, o link publicado, as tecnologias usadas, o que você aprendeu e próximos passos. Fixe o repositório no seu perfil." },
  ];
}

export const projetos: Projeto[] = bruto.trim().split("\n").map((linha, i) => {
  const [nome, nv, st, resumo, fs] = linha.split("|") as [string, keyof typeof niveis, string, string, string];
  const stack = stacks[st] ?? ["HTML"];
  const funcionalidades = fs.split(";");
  return { n: i + 1, slug: slugify(nome), nome, nivel: niveis[nv], stack, resumo, funcionalidades, guia: montarGuia(nome, stack, funcionalidades) };
});

export const getProjeto = (slug: string) => projetos.find((p) => p.slug === slug);
