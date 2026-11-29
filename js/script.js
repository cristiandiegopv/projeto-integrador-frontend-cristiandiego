/*
  PLANEJAMENTO
  TEMA: planos de acompanhamento nutricional da Amanda Janine.

  ENTRADA: busca por nome, modalidade, filtro de planos mensais, plano
  escolhido e observação opcional (tudo digitado ou clicado na página).

  PROCESSAMENTO: calcular o preço mensal de cada plano, classificar em
  faixa (econômico, intermediário, premium), descrever a modalidade,
  filtrar a lista, somar o pedido e achar o plano online de menor mensalidade.

  SAÍDA: cards de planos, resumo da lista, pedido do visitante e link
  do WhatsApp com a mensagem pronta.

  PSEUDOCÓDIGO:
  1. Criar a lista de planos
  2. Para cada plano: calcular preço mensal e faixa (map)
  3. Aplicar busca e filtros (filter) e ordenar uma cópia (sort)
  4. Desenhar os cards e o resumo
  5. Ao escolher um plano: confirmar e adicionar ao pedido
  6. Somar o pedido e montar o link do WhatsApp

  QUEM DISPARA O QUÊ:
  - clique na seção #resultado (UM ouvinte para as duas listas) -> tratarCliqueResultado
        "Escolher este plano" -> abrirConfirmacao -> desenhar()
        "Remover" (item do pedido) -> removerDoPedido -> desenhar()
  - clique em "Adicionar ao meu pedido" -> confirmarPlano -> desenhar() e foco no link do WhatsApp
  - clique em "Cancelar" ou tecla Escape no painel -> fecharConfirmacao -> desenhar()
  - digitar na busca (input) / mudar a modalidade (change) -> desenhar()
  - clique em "Mostrar só planos mensais" -> tratarCliqueMensais -> desenhar()

  A tela é sempre desenhada a partir dos arrays "planos" (catálogo, só leitura)
  e "pedido" (itens escolhidos pelo visitante). Nada é salvo: o pedido existe
  só na memória da página.
*/

// Número da nutricionista: só dígitos, com DDI 55 + DDD. TROQUE pelo número real.
const NUMERO_WHATSAPP = "5583999999999";

// ---------- DADOS ----------
const planos = [
    { id: 1, nome: "Plano Raiz", modalidade: "presencial", preco: 200, duracaoMeses: 1 },
    { id: 2, nome: "Plano Florescer", modalidade: "presencial", preco: 540, duracaoMeses: 3 },
    { id: 3, nome: "Plano Plenitude", modalidade: "presencial", preco: 900, duracaoMeses: 6 },
    { id: 4, nome: "Plano Raiz", modalidade: "online", preco: 170, duracaoMeses: 1 },
    { id: 5, nome: "Plano Florescer", modalidade: "online", preco: 460, duracaoMeses: 3 },
    { id: 6, nome: "Plano Plenitude", modalidade: "online", preco: 760, duracaoMeses: 6 }
];

// Itens escolhidos pelo visitante: { id, planoId, observacao }
const pedido = [];

// Estado da tela que não vem do HTML
const estado = {
    apenasMensais: false,
    planoEmConfirmacaoId: null,
    proximoIdPedido: 1
};

const rotulosFaixa = {
    economico: "Econômico",
    intermediario: "Intermediário",
    premium: "Premium"
};

// ---------- FUNÇÕES QUE CALCULAM (não mexem na página) ----------

/*
  ESCOPO LOCAL: "precoComDesconto" só existe dentro desta função. Fora dela,
  usar esse nome daria erro. Já os parâmetros (preco, meses, desconto) também
  são locais: cada chamada tem os seus.
*/
function calcularPrecoMensal(preco, meses, desconto = 0) {
    const precoComDesconto = preco - preco * desconto;
    return precoComDesconto / meses;
}

// Classifica em três faixas, testando do menor limite para o maior
function classificarFaixa(precoMensal) {
    if (precoMensal <= 140) {
        return "economico";
    } else if (precoMensal <= 175) {
        return "intermediario";
    } else {
        return "premium";
    }
}

// switch: uma descrição para cada modalidade, com break em todos os cases e default
function descreverModalidade(modalidade) {
    let descricao = "";
    switch (modalidade) {
        case "presencial":
            descricao = "Inclui avaliação antropométrica.";
            break;
        case "online":
            descricao = "Atendimento a distância.";
            break;
        default:
            descricao = "Modalidade não informada.";
            break;
    }
    return descricao;
}

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// reduce: soma os preços mensais e divide pela quantidade
function calcularMediaMensal(lista) {
    if (lista.length === 0) {
        return 0;
    }
    const soma = lista.reduce((acumulado, plano) => acumulado + plano.precoMensal, 0);
    return soma / lista.length;
}

// for...of com acumulador: soma o valor dos planos do pedido
function somarPedido(itens) {
    let total = 0;
    for (const item of itens) {
        total += item.plano.preco;
    }
    return total;
}

/*
  while: percorre a lista até achar o primeiro plano da modalidade pedida.
  A condição é atualizada DENTRO do laço (i++), senão ele nunca terminaria.
  Como a lista chega ordenada por preço mensal, o primeiro encontrado é o de
  menor mensalidade.
*/
function buscarPrimeiroPorModalidade(lista, modalidade) {
    let i = 0;
    while (i < lista.length && lista[i].modalidade !== modalidade) {
        i++;
    }
    return i < lista.length ? lista[i] : null;
}

// Devolve um plano completo (com preço mensal e faixa), sem alterar o original.
function enriquecerPlano(plano) {
    const precoMensal = calcularPrecoMensal(plano.preco, plano.duracaoMeses);
    return {
        id: plano.id,
        nome: plano.nome,
        modalidade: plano.modalidade,
        preco: plano.preco,
        duracaoMeses: plano.duracaoMeses,
        precoMensal: precoMensal,
        faixa: classificarFaixa(precoMensal)
    };
}

function correspondeAoFiltro(plano, termo, modalidade, apenasMensais) {
    const nomeConfere = plano.nome.toLowerCase().includes(termo);
    const modalidadeConfere = modalidade === "todas" || plano.modalidade === modalidade;
    const mensalConfere = apenasMensais === false || plano.duracaoMeses === 1;
    return nomeConfere && modalidadeConfere && mensalConfere;
}

function montarTextoResumo(visiveis, total) {
    if (visiveis.length === 0) {
        return "Nenhum plano encontrado com esses filtros.";
    }
    const media = calcularMediaMensal(visiveis);
    let texto = `Mostrando ${visiveis.length} de ${total} planos. Preço mensal médio: ${formatarPreco(media)}.`;

    const menorMensalidade = buscarPrimeiroPorModalidade(visiveis, "online");
    if (menorMensalidade !== null) {
        texto += ` Menor mensalidade online: ${menorMensalidade.nome}.`;
    }
    return texto;
}

// Junta cada item do pedido com os dados do plano correspondente
function montarItensDoPedido(itensPedido, catalogo) {
    return itensPedido.map((item) => ({
        id: item.id,
        plano: catalogo.find((plano) => plano.id === item.planoId),
        observacao: item.observacao
    }));
}

function montarTextoPedido(itens) {
    if (itens.length === 0) {
        return "Seu pedido está vazio. Escolha um plano na lista.";
    }
    const palavra = itens.length === 1 ? "plano" : "planos";
    return `Seu pedido tem ${itens.length} ${palavra}. Soma dos valores: ${formatarPreco(somarPedido(itens))}.`;
}

function montarMensagemWhatsapp(itens) {
    const linhas = itens.map((item, indice) => {
        let linha = `${indice + 1}) ${item.plano.nome} (${item.plano.modalidade}) - ${formatarPreco(item.plano.preco)}`;
        if (item.observacao !== "") {
            linha += ` | Obs.: ${item.observacao}`;
        }
        return linha;
    });
    return `Olá, Amanda! Tenho interesse nos seguintes planos:\n${linhas.join("\n")}\nPodemos conversar?`;
}

function montarLinkWhatsapp(itens) {
    return `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(montarMensagemWhatsapp(itens))}`;
}

// ---------- ELEMENTOS DA PÁGINA ----------
const secaoResultado = document.querySelector("#resultado");
const lista = document.querySelector("#lista-planos");
const textoResumo = document.querySelector("#resumo");
const campoBusca = document.querySelector("#busca");
const seletorModalidade = document.querySelector("#filtro-modalidade");
const botaoMensais = document.querySelector("#botao-mensais");
const painelConfirmacao = document.querySelector("#painel-confirmacao");
const textoConfirmacao = document.querySelector("#texto-confirmacao");
const campoObservacao = document.querySelector("#observacao");
const botaoConfirmar = document.querySelector("#botao-confirmar");
const botaoCancelar = document.querySelector("#botao-cancelar");
const listaPedido = document.querySelector("#lista-pedido");
const textoResumoPedido = document.querySelector("#resumo-pedido");
const areaWhatsapp = document.querySelector("#area-whatsapp");

// ---------- FUNÇÕES QUE MEXEM NA PÁGINA ----------

// Cria o <li> de UM plano. Texto sempre via textContent (nunca innerHTML).
function criarElementoPlano(plano) {
    const item = document.createElement("li");
    item.classList.add("plano-item", `faixa-${plano.faixa}`);
    item.dataset.id = String(plano.id);

    const titulo = document.createElement("h3");
    titulo.textContent = `${plano.nome} (${plano.modalidade})`;

    const detalhe = document.createElement("p");
    detalhe.textContent = `${formatarPreco(plano.preco)} | Duração (meses): ${plano.duracaoMeses} | ${formatarPreco(plano.precoMensal)} por mês`;

    const descricao = document.createElement("p");
    descricao.textContent = descreverModalidade(plano.modalidade);

    const rotulo = document.createElement("p");
    rotulo.textContent = `Faixa: ${rotulosFaixa[plano.faixa]}`;

    const botaoEscolher = document.createElement("button");
    botaoEscolher.type = "button";
    botaoEscolher.dataset.acao = "escolher";
    botaoEscolher.setAttribute("aria-expanded", String(plano.id === estado.planoEmConfirmacaoId));
    botaoEscolher.setAttribute("aria-controls", "painel-confirmacao");
    botaoEscolher.setAttribute("aria-label", `Escolher este plano: ${plano.nome} (${plano.modalidade})`);
    botaoEscolher.textContent = "Escolher este plano";

    item.append(titulo, detalhe, descricao, rotulo, botaoEscolher);
    return item;
}

// Cria o <li> de UM item do pedido (com o botão Remover).
function criarElementoPedido(item) {
    const elemento = document.createElement("li");
    elemento.classList.add("pedido-item");
    elemento.dataset.id = String(item.id);

    const descricao = document.createElement("p");
    descricao.textContent = `${item.plano.nome} (${item.plano.modalidade}) - ${formatarPreco(item.plano.preco)}`;
    elemento.append(descricao);

    if (item.observacao !== "") {
        const obs = document.createElement("p");
        obs.textContent = `Observação: ${item.observacao}`;
        elemento.append(obs);
    }

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.dataset.acao = "remover";
    botaoRemover.setAttribute("aria-label", `Remover do pedido: ${item.plano.nome} (${item.plano.modalidade})`);
    botaoRemover.textContent = "Remover";
    elemento.append(botaoRemover);

    return elemento;
}

function desenharPainelConfirmacao() {
    const plano = planos.find((p) => p.id === estado.planoEmConfirmacaoId);

    if (plano === undefined) {
        painelConfirmacao.hidden = true;
        return;
    }

    textoConfirmacao.textContent = `Você escolheu o ${plano.nome} (${plano.modalidade}), por ${formatarPreco(plano.preco)}. Deseja adicioná-lo ao seu pedido?`;
    painelConfirmacao.hidden = false;
}

function desenharPedido() {
    const itens = montarItensDoPedido(pedido, planos);

    listaPedido.replaceChildren(...itens.map(criarElementoPedido));
    textoResumoPedido.textContent = montarTextoPedido(itens);

    if (itens.length === 0) {
        areaWhatsapp.replaceChildren();
        return;
    }

    const link = document.createElement("a");
    link.href = montarLinkWhatsapp(itens);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.classList.add("botao");
    link.textContent = "Enviar pedido para a Amanda no WhatsApp";
    areaWhatsapp.replaceChildren(link);
}

// Redesenha tudo a partir dos arrays, respeitando os filtros.
function desenhar() {
    const termo = campoBusca.value.trim().toLowerCase();
    const modalidade = seletorModalidade.value;

    // map e filter criam arrays NOVOS, então o sort não altera "planos"
    const visiveis = planos
        .map(enriquecerPlano)
        .filter((plano) => correspondeAoFiltro(plano, termo, modalidade, estado.apenasMensais))
        .sort((a, b) => a.precoMensal - b.precoMensal);

    lista.replaceChildren(...visiveis.map(criarElementoPlano));
    textoResumo.textContent = montarTextoResumo(visiveis, planos.length);
    desenharPainelConfirmacao();
    desenharPedido();
}

// Devolve o foco ao botão "Escolher" do plano (ou à busca, se ele não estiver visível)
function devolverFoco(planoId) {
    const botao = lista.querySelector(`li[data-id="${planoId}"] button[data-acao="escolher"]`);
    if (botao !== null) {
        botao.focus();
    } else {
        campoBusca.focus();
    }
}

// ---------- AÇÕES ----------

function abrirConfirmacao(planoId) {
    estado.planoEmConfirmacaoId = planoId;
    campoObservacao.value = "";
    desenhar();
    campoObservacao.focus();
}

function fecharConfirmacao() {
    const planoId = estado.planoEmConfirmacaoId;
    if (planoId === null) {
        return;
    }
    estado.planoEmConfirmacaoId = null;
    desenhar();
    devolverFoco(planoId);
}

function confirmarPlano() {
    const planoId = estado.planoEmConfirmacaoId;
    if (planoId === null) {
        return;
    }

    const observacao = campoObservacao.value.trim();
    const existente = pedido.find((item) => item.planoId === planoId);

    if (existente !== undefined) {
        existente.observacao = observacao;
    } else {
        pedido.push({ id: estado.proximoIdPedido, planoId: planoId, observacao: observacao });
        estado.proximoIdPedido++;
    }

    estado.planoEmConfirmacaoId = null;
    desenhar();

    // Depois de confirmar, o próximo passo é enviar o pedido: levamos o foco até o link
    const linkWhatsapp = areaWhatsapp.querySelector("a");
    if (linkWhatsapp !== null) {
        linkWhatsapp.focus();
        linkWhatsapp.scrollIntoView({ block: "center" });
    }
}

function removerDoPedido(idItem) {
    const indice = pedido.findIndex((item) => item.id === idItem);
    if (indice === -1) {
        return;
    }
    pedido.splice(indice, 1);
    desenhar();
    campoBusca.focus();
}

// ---------- OUVINTES (funções nomeadas) ----------

// Delegação: UM ouvinte na seção atende os botões das DUAS listas,
// inclusive os criados depois (itens novos do pedido).
function tratarCliqueResultado(evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (botao === null) {
        return;
    }
    const item = botao.closest("li[data-id]");
    if (item === null) {
        return;
    }

    // Coerção explícita: dataset sempre devolve texto, então convertemos com Number()
    const id = Number(item.dataset.id);
    const acao = botao.dataset.acao;

    if (acao === "escolher") {
        abrirConfirmacao(id);
    } else if (acao === "remover") {
        removerDoPedido(id);
    }
}

function tratarCliqueMensais() {
    estado.apenasMensais = !estado.apenasMensais;
    botaoMensais.setAttribute("aria-pressed", String(estado.apenasMensais));
    desenhar();
}

function tratarTeclaPainel(evento) {
    if (evento.key === "Escape") {
        fecharConfirmacao();
    }
}

// ---------- INICIALIZAÇÃO (cada recurso registra seus ouvintes UMA vez) ----------

function iniciarListas() {
    secaoResultado.addEventListener("click", tratarCliqueResultado);
}

function iniciarFiltros() {
    campoBusca.addEventListener("input", desenhar);
    seletorModalidade.addEventListener("change", desenhar);
    botaoMensais.addEventListener("click", tratarCliqueMensais);
}

function iniciarPainel() {
    botaoConfirmar.addEventListener("click", confirmarPlano);
    botaoCancelar.addEventListener("click", fecharConfirmacao);
    painelConfirmacao.addEventListener("keydown", tratarTeclaPainel);
}

const elementosNecessarios = [
    secaoResultado, lista, textoResumo, campoBusca, seletorModalidade, botaoMensais,
    painelConfirmacao, textoConfirmacao, campoObservacao, botaoConfirmar, botaoCancelar,
    listaPedido, textoResumoPedido, areaWhatsapp
];

if (elementosNecessarios.includes(null)) {
    console.error("Algum elemento da seção #resultado não foi encontrado no HTML.");
} else {
    iniciarListas();
    iniciarFiltros();
    iniciarPainel();
    desenhar();
}