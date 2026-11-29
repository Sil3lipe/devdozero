export interface Desafio { n: number; area: "HTML" | "CSS" | "JS"; nivel: "Fácil" | "Médio" | "Difícil"; titulo: string; enunciado: string; dica: string; passos: string[] }

// área|nível(1-3)|título|enunciado|dica
const bruto = `
HTML|1|Olá mundo|Crie uma página com DOCTYPE, título na aba e um h1.|Comece por <!DOCTYPE html> e lembre do <title> dentro do <head>.
HTML|1|Currículo em texto|Monte um currículo usando só h1-h3, p e listas.|Use <ul> para habilidades e <ol> para experiências por data.
HTML|1|Menu de restaurante|Crie um cardápio com seções e preços usando <dl>.|<dt> é o prato, <dd> a descrição e o preço.
HTML|1|Links de âncora|Página longa com sumário que pula para cada seção.|Dê id às seções e use href="#id".
HTML|1|Galeria com legenda|Exiba 4 imagens com figure e figcaption.|Todo <img> precisa de alt descritivo.
HTML|1|Tabela de notas|Tabela de alunos com thead, tbody e tfoot com a média.|tfoot fica após tbody e resume os dados.
HTML|1|Horário escolar|Tabela semanal usando colspan para o intervalo.|colspan="5" faz uma célula ocupar 5 colunas.
HTML|2|Formulário de contato|Nome, e-mail, assunto (select) e mensagem, todos com label.|O for do label deve igualar o id do campo.
HTML|2|Cadastro validado|Senha com minlength 8 e CEP com pattern.|pattern="[0-9]{5}-[0-9]{3}" valida CEP.
HTML|2|Pesquisa de satisfação|Use radio, checkbox, range e textarea em fieldsets.|Radios do mesmo grupo compartilham o atributo name.
HTML|2|FAQ nativo|Crie 5 perguntas expansíveis sem JavaScript.|<details> com <summary> já abre e fecha sozinho.
HTML|2|Página semântica|Reescreva um layout de divs com header, nav, main, article, aside, footer.|Só um <main> por página.
HTML|2|Player de vídeo|Vídeo com controles, poster e legenda em .vtt.|<track kind="subtitles" srclang="pt"> dentro do <video>.
HTML|2|Mapa incorporado|Incorpore um mapa do Google com iframe responsivo.|No Google Maps, use Compartilhar → Incorporar.
HTML|2|Imagem responsiva|Use picture com versões para mobile e desktop.|<source media="(min-width:800px)" srcset="...">.
HTML|2|Citações|Página de frases célebres com blockquote, cite e q.|cite é o título da obra, não o autor.
HTML|3|Acessibilidade 100|Faça uma página atingir 100 no Lighthouse de acessibilidade.|Verifique contraste, lang, alt e labels.
HTML|3|SEO básico|Adicione meta description, Open Graph e títulos hierárquicos.|og:title, og:description e og:image no <head>.
HTML|3|Modal nativo|Use <dialog> para abrir uma janela (com um mínimo de JS).|dialog.showModal() abre como modal.
HTML|3|Template clonável|Use <template> e JS para gerar 10 cards.|template.content.cloneNode(true).
CSS|1|Cores da marca|Estilize uma página com 3 cores usando variáveis.|Declare em :root e use var(--nome).
CSS|1|Botão bonito|Crie um botão com padding, borda arredondada e hover.|Adicione transition para suavizar o hover.
CSS|1|Tipografia|Importe uma Google Font e crie escala de títulos.|Use rem para manter proporção.
CSS|1|Centralizar div|Centralize uma caixa na tela de 3 formas diferentes.|flex + place-items, grid + place-items, margin auto.
CSS|1|Box model|Mostre visualmente margin, border e padding numa caixa.|box-sizing: border-box facilita as contas.
CSS|1|Lista zebrada|Linhas alternadas de cor em uma tabela.|tr:nth-child(even).
CSS|1|Links estilizados|Estados :link, :visited, :hover, :focus, :active.|A ordem LVHFA importa.
CSS|2|Navbar flex|Logo à esquerda e links à direita.|justify-content: space-between.
CSS|2|Cards em grid|Grade responsiva sem media query.|repeat(auto-fit, minmax(240px, 1fr)).
CSS|2|Layout Holy Grail|Header, footer, duas sidebars e conteúdo com grid-template-areas.|Nomeie áreas e atribua com grid-area.
CSS|2|Footer no fundo|Rodapé colado embaixo mesmo com pouco conteúdo.|body em flex column com min-height:100vh e main flex:1.
CSS|2|Header fixo|Cabeçalho que gruda no topo ao rolar.|position: sticky; top: 0.
CSS|2|Selo no card|Etiqueta "Novo" no canto do card.|Pai relative, filho absolute.
CSS|2|Gradiente hero|Seção hero com gradiente e texto centralizado.|linear-gradient(135deg, cor1, cor2).
CSS|2|Imagem de capa|Imagem que preenche o card sem distorcer.|object-fit: cover.
CSS|2|Menu mobile CSS|Menu hambúrguer com checkbox hack.|input:checked ~ nav { display: block }.
CSS|2|Tema escuro|Detecte o tema do sistema e troque cores.|@media (prefers-color-scheme: dark).
CSS|2|Tooltip|Dica que aparece no hover usando ::after.|content: attr(data-tip).
CSS|2|Tipografia fluida|Título que cresce com a tela.|font-size: clamp(2rem, 6vw, 5rem).
CSS|3|Loader animado|Spinner girando só com CSS.|@keyframes com rotate(360deg) e border-top colorido.
CSS|3|Card flip|Card que vira mostrando o verso.|transform-style: preserve-3d e backface-visibility.
CSS|3|Texto digitando|Efeito máquina de escrever.|animation com steps() e width em ch.
CSS|3|Glassmorphism|Painel com efeito de vidro.|backdrop-filter: blur(10px) e fundo semitransparente.
CSS|3|Masonry|Galeria estilo Pinterest.|columns: 3 e break-inside: avoid.
CSS|3|Clone de botão famoso|Recrie fielmente um botão de um site conhecido.|Use o DevTools para inspecionar valores.
CSS|3|Desenho em CSS|Desenhe um ícone (café, gato...) só com divs.|border-radius e pseudo-elementos fazem milagres.
CSS|3|Scroll snap|Carrossel que encaixa a cada slide.|scroll-snap-type: x mandatory.
CSS|3|Container query|Card que muda de layout pelo tamanho do pai.|container-type: inline-size e @container.
CSS|3|Reduced motion|Desative animações para quem prefere.|@media (prefers-reduced-motion: reduce).
CSS|3|BEM refactor|Reescreva um CSS bagunçado usando BEM.|bloco__elemento--modificador.
JS|1|Par ou ímpar|Função que diz se um número é par.|Use o operador % 2.
JS|1|Maior de três|Retorne o maior de três números sem Math.max.|Compare em pares com if.
JS|1|Tabuada|Imprima a tabuada de um número.|Um for de 1 a 10.
JS|1|FizzBuzz|De 1 a 100: Fizz (3), Buzz (5), FizzBuzz (ambos).|Teste o caso de 15 primeiro.
JS|1|Inverter texto|Inverta uma string.|split(""), reverse(), join("").
JS|1|Contar vogais|Conte vogais de uma frase.|Use includes com "aeiou".
JS|1|Celsius → Fahrenheit|Converta temperaturas.|F = C × 9/5 + 32.
JS|1|Média de notas|Calcule média de um array e diga se aprovou.|reduce para somar, depois divida pelo length.
JS|1|Palíndromo|Verifique se uma palavra é palíndromo.|Normalize com toLowerCase antes de comparar.
JS|1|Contador de cliques|Botão que conta quantas vezes foi clicado.|addEventListener("click") e textContent.
JS|2|Fatorial|Calcule fatorial de forma iterativa e recursiva.|Caso base: 0! = 1.
JS|2|Fibonacci|Gere os N primeiros números de Fibonacci.|Cada termo é a soma dos dois anteriores.
JS|2|Números primos|Liste primos até N.|Teste divisores só até a raiz quadrada.
JS|2|Remover duplicados|Remova itens repetidos de um array.|[...new Set(array)].
JS|2|Agrupar por|Agrupe objetos por uma propriedade.|reduce acumulando num objeto.
JS|2|Ordenar produtos|Ordene por preço e por nome.|sort((a,b) => a.preco - b.preco) e localeCompare.
JS|2|Capitalizar|Primeira letra de cada palavra maiúscula.|split(" ") e map.
JS|2|Anagrama|Verifique se duas palavras são anagramas.|Ordene as letras e compare.
JS|2|Trocar tema|Botão que alterna classe dark no body.|classList.toggle("dark").
JS|2|Lista dinâmica|Input que adiciona itens numa ul.|createElement("li") e append.
JS|2|Validar formulário|Mostre erros abaixo de cada campo.|preventDefault no submit e checagens.
JS|2|Contador de caracteres|Mostre quantos caracteres faltam num textarea.|Evento input e value.length.
JS|2|Relógio digital|Mostre a hora atualizando a cada segundo.|setInterval e toLocaleTimeString.
JS|2|Gerador de cores|Botão que gera uma cor hex aleatória e pinta o fundo.|Math.random().toString(16).
JS|2|Abas|Componente de abas que mostra um painel por vez.|Use data-attributes para ligar aba e painel.
JS|2|Acordeão|FAQ que abre um item e fecha os outros.|Percorra todos e remova a classe aberta.
JS|2|Salvar preferências|Lembre o tema escolhido após recarregar.|localStorage.setItem/getItem.
JS|2|Busca em lista|Filtre uma lista enquanto digita.|filter + includes em lowercase.
JS|2|Countdown|Contagem regressiva até uma data.|Diferença em ms entre Date e agora.
JS|2|Dado virtual|Role 2 dados e mostre a soma.|Math.floor(Math.random()*6)+1.
JS|3|Debounce|Implemente debounce para uma busca.|clearTimeout a cada chamada.
JS|3|Deep clone|Clone um objeto aninhado.|structuredClone ou recursão.
JS|3|Flatten|Achate um array aninhado de qualquer profundidade.|Recursão ou array.flat(Infinity).
JS|3|Promise sleep|Crie sleep(ms) e use com await.|new Promise(r => setTimeout(r, ms)).
JS|3|Fetch de usuários|Liste usuários de jsonplaceholder.typicode.com.|await fetch(...).then(r => r.json()).
JS|3|Loading e erro|Mostre carregando e mensagem de erro no fetch.|try/catch/finally.
JS|3|Paginação|Paginar uma lista de 100 itens em páginas de 10.|slice((p-1)*10, p*10).
JS|3|Scroll infinito|Carregue mais itens ao chegar no fim.|IntersectionObserver num elemento sentinela.
JS|3|Arrastar e soltar|Reordene itens com drag and drop.|Eventos dragstart, dragover e drop.
JS|3|Classe Conta|Classe ContaBancaria com depositar e sacar com validação.|Lance erro se saldo insuficiente.
JS|3|Herança|Classe Animal e subclasses que sobrescrevem falar().|extends e super().
JS|3|Módulos|Divida um app em 3 módulos ES.|<script type="module"> e export/import.
JS|3|Delegação de eventos|Um único listener para 100 botões.|event.target.closest("button").
JS|3|Carrinho|Carrinho com adicionar, remover e total.|Mantenha um array como fonte da verdade e re-renderize.
JS|3|Jogo da memória|Pares de cartas que viram.|Guarde as duas cartas viradas e compare.
JS|3|Validar CPF|Verifique dígitos verificadores de um CPF.|Pesquise o algoritmo de módulo 11.
JS|3|Roteador SPA|Troque conteúdo por hash (#/sobre) sem recarregar.|Evento hashchange.
JS|3|Canvas|Desenhe um gráfico de barras no canvas.|getContext("2d") e fillRect.
JS|3|Geolocalização|Mostre latitude e longitude do usuário.|navigator.geolocation.getCurrentPosition.
JS|3|Copiar para área de transferência|Botão que copia um texto.|navigator.clipboard.writeText.
`;

const niveis = { "1": "Fácil", "2": "Médio", "3": "Difícil" } as const;

export const desafios: Desafio[] = bruto.trim().split("\n").map((linha, i) => {
  const [area, nv, titulo, enunciado, dica] = linha.split("|") as [Desafio["area"], keyof typeof niveis, string, string, string];
  const base = area === "HTML" ? "index.html" : area === "CSS" ? "index.html + style.css" : "index.html + app.js";
  return {
    n: i + 1, area, nivel: niveis[nv], titulo, enunciado, dica,
    passos: [
      `Crie uma pasta "desafio-${String(i + 1).padStart(3, "0")}" com ${base}.`,
      "Leia o enunciado e escreva em comentários os passos que você imagina.",
      `Implemente a parte mais simples primeiro. Dica: ${dica}`,
      area === "JS" ? "Teste com console.log a cada passo e abra o DevTools (F12) para ver erros." : "Abra no navegador e use o DevTools (F12) para inspecionar elementos.",
      "Refatore: nomes claros, sem repetição. Faça commit no GitHub.",
    ],
  };
});
