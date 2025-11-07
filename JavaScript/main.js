// Abre o modal de navegação da página Menu
function toggleModal() {
  let modal = document.getElementById('modal_navegacao');
  modal.classList.toggle('active');
}

// Fecha o modal ao clicar fora do conteúdo ou no ícone menu de novo
window.addEventListener('click', function(event) {
  let modal = document.getElementById('modal_navegacao');
  let button = document.querySelector('.navegacao_menu');

  if (!modal.contains(event.target) && event.target !== button) {
    modal.classList.remove('active');
  }
});

// Pega as informações de cada produto e adiciona ao modal
function openModal(imgElement) {
  let modal = document.getElementById("modal_imagens");
  let modalImg = document.getElementById("modal_Img");
  let caption = document.getElementById("descricao");

  modal.style.display = "block";
  modalImg.src = imgElement.src;
  caption.innerHTML = imgElement.alt;
}

// Fecha o modal ao clicar no X do canto da tela
function closeModal() {
  document.getElementById("modal_imagens").style.display = "none";
  document.getElementById('modal_compras').style.display = 'none';
}

// Modal para a navegação pelas outras páginas do site
  const navIcon = document.getElementById("nav_icon");
  const navLinks = document.getElementById("nav_links");

// Abre e fecha o modal de navegação
  navIcon.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  document.querySelectorAll(".navegacao_link").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("show");
    });
  });

  document.addEventListener("click", (event) => {
    if (!navIcon.contains(event.target) && !navLinks.contains(event.target)) {
      navLinks.classList.remove("show");
    }
});

// Controla o carrosel das categorias dos produtos
function mudarSlide(direcao) {
  const container = document.querySelector('.categoria_itens_container');
  const larguraItem = container.querySelector('.categoria_itens').offsetWidth;
  container.scrollBy({left: direcao * larguraItem, behavior: 'smooth'});
}

// Modal de compras de cada produto
function abrirModalCompra(botao) {
  // Encontra o container do produto
  const produto = botao.closest('.categoria_itens');

  // Pega os dados do produto
  const imagem = produto.querySelector('img').src;
  const nome = produto.querySelectorAll('.legenda')[0].textContent;
  const preco = produto.querySelectorAll('.legenda')[1].textContent;

  // Pega os elementos do modal
  const modal = document.getElementById('modal_compras');
  const modalImg = document.getElementById('modal_compras_Img');
  const modalNome = document.getElementById('modal_nome_produto');
  const modalPreco = document.getElementById('modal_preco_produto');
  const modalQuantidade = document.getElementById('modal_quantidade');
  const modalTotal = document.getElementById('modal_total_produto');
  const botaoAumentar = document.getElementById('mais');
  const botaoDiminuir = document.getElementById('menos');
  const botaoAdicionar = document.getElementById('modal_cart');
  const botaoLimpar = document.getElementById('modal_clear');

  // Define os valores no modal
  modalImg.src = imagem;
  modalNome.textContent = nome;
  modalPreco.textContent = preco;

  // Função para atualizar o total
  function atualizarTotal() {
    const quantidade = parseInt(modalQuantidade.value) || 0;
    const precoUnit = parseFloat(preco.replace('R$', '').trim()) || 0;
    modalTotal.value = (quantidade * precoUnit).toFixed(2);
  }

  // Define os cliques apenas uma vez (sem acumular)
  botaoAumentar.onclick = () => {
    modalQuantidade.value = parseInt(modalQuantidade.value) + 1;
    atualizarTotal();
  };

  botaoDiminuir.onclick = () => {
    const valorAtual = parseInt(modalQuantidade.value);
    if (valorAtual > 0) {
      modalQuantidade.value = valorAtual - 1;
      atualizarTotal();
    }
  };

  // Botão adicionar ao carrinho
  botaoAdicionar.onclick = () => {
    const quantidade = parseInt(modalQuantidade.value) || 0;
    const precoUnit = parseFloat(preco.replace('R$', '').trim()) || 0;
    const total = (quantidade * precoUnit).toFixed(2);

    if (quantidade <= 0) {
      alert('Por favor, selecione uma quantidade antes de adicionar.');
      return;
    }

    console.log('Produto adicionado ao carrinho:');
    console.log('🛍️ Nome:', nome);
    console.log('📦 Quantidade:', quantidade);
    console.log('💲 Preço unitário: R$', precoUnit.toFixed(2));
    console.log('💰 Total: R$', total);

    // Cria o objeto do produto
  const produtoCarrinho = {
    nome: nome,
    imagem: imagem,
    preco: precoUnit,
    quantidade: quantidade,
    total: total
  };

  // Pega o carrinho atual (ou cria um novo)
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

  // Verifica se o produto já existe no carrinho
  const existente = carrinho.find(p => p.nome === nome);
  if (existente) {
    existente.quantidade += quantidade;
    existente.total = (existente.quantidade * existente.preco).toFixed(2);
  } else {
    carrinho.push(produtoCarrinho);
  }

  // Salva no localStorage
  localStorage.setItem('carrinho', JSON.stringify(carrinho));

  alert('Produto adicionado ao carrinho!');
  modal.style.display = 'none';
}

  // Botão limpar ao carrinho
  botaoLimpar.onclick = () => {
    modalQuantidade.value = 0;
    modalTotal.value = 0;
  }
  // Reseta os campos
  modalQuantidade.value = 0;
  modalTotal.value = parseFloat(preco.replace('R$', '').trim()) || 0;

  // Exibe o modal
  modal.style.display = 'block';

  // Atualiza o total quando o usuário digita manualmente
  modalQuantidade.oninput = atualizarTotal;
}

// Associa a função aos botões de comprar
document.querySelectorAll('.botao_comprar').forEach(botao => {
  botao.addEventListener('click', function() {
    abrirModalCompra(this);
  });
});

let taxa_entrega = 10; // R$10 de frete
let imposto_percentual = 0.07; // 7% de imposto
let descontoQuantidade = 0;

// Função do carrinho de compras
function carregarCarrinho() {
  const lista = document.getElementById('lista_carrinho');
  const precoFinal = document.getElementById('preco_final');
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  lista.innerHTML = '';

  if (carrinho.length === 0) {
    lista.innerHTML = '<p>O carrinho está vazio.</p>';
    precoFinal.value = 0;
    atualizarCustos();
    return;
  }

  let total = 0;

  carrinho.forEach((item, index) => {
    let precoItem = item.total;

    // Desconto automático baseado na quantidade comprada
    if (item.quantidade >= 10) {
      precoItem *= 0.90; // 10% de desconto
    } else if (item.quantidade >= 5) {
      precoItem *= 0.95; // 5% de desconto
    }

    total += precoItem;

    // Aparece o produto e os dados no carrinho
    const div = document.createElement('div');
    div.classList.add('item_carrinho');
    div.innerHTML = `
      <img src="${item.imagem}" alt="${item.nome}" width="80">
      <span><strong>${item.nome}</strong></span><br>
      <span>Preço: R$ ${item.preco.toFixed(2)}</span><br>
      <span>Quantidade: ${item.quantidade}</span><br>
      <span>Total com desconto: R$ ${precoItem.toFixed(2)}</span><br>
      <button onclick="removerItem(${index})">Remover</button>
      <hr>
    `;
    lista.appendChild(div);
  });

  precoFinal.value = total.toFixed(2);
  atualizarCustos();
  atualizarDataHora();
}

// Cálculo de taxas e frete
function atualizarCustos() {
  const precoFinal = parseFloat(document.getElementById('preco_final').value);
  const taxas = precoFinal * imposto_percentualL;
  const frete = taxa_entrega;
  const totalGeral = precoFinal + taxas + frete - (parseFloat(localStorage.getItem('pontosFidelidade')) || 0);

  document.getElementById('taxas').value = taxas.toFixed(2);
  document.getElementById('frete').value = frete.toFixed(2);
  document.getElementById('total_geral').value = totalGeral.toFixed(2);
}

// Remover item
function removerItem(index) {
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  carrinho.splice(index, 1);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  carregarCarrinho();
}

// Limpar carrinho
document.getElementById('limpar_carrinho').onclick = () => {
  localStorage.removeItem('carrinho');
  carregarCarrinho();
};

//Aplicar pontos
document.getElementById('aplicar_pontos').onclick = () => {
  const pontos = parseFloat(document.getElementById('pontos').value);
  localStorage.setItem('pontosFidelidade', pontos);
  atualizarCustos();
  alert(`Você aplicou ${pontos} ponto(s) de fidelidade! (-R$ ${pontos.toFixed(2)})`);
};

// Calcular troco
document.getElementById('valor_pago').addEventListener('input', () => {
  const pago = parseFloat(document.getElementById('valor_pago').value);
  const total = parseFloat(document.getElementById('total_geral').value);
  if (!isNaN(pago) && !isNaN(total)) {
    document.getElementById('troco').value = (pago - total).toFixed(2);
  }
});

// Conversor de moeda
document.getElementById('converter_moeda').onclick = async () => {
  const moeda = document.getElementById('moeda').value;
  const total = parseFloat(document.getElementById('total_geral').value);
  const valorConvertido = document.getElementById('valor_convertido');

  const taxasCambio = {
    "USD": 0.18, // 1 BRL = 0.18 USD
    "EUR": 0.17, // 1 BRL = 0.17 EUR
    "JPY": 28.5, // 1 BRL = 28.5 JPY
    "BRL": 1
  };

  const convertido = total * taxasCambio[moeda];
  valorConvertido.value = `${convertido.toFixed(2)} ${moeda}`;
};

// Sistema de Data e Hora
function atualizarDataHora() {
  const agora = new Date();

  // Formatações amigáveis em português
  const dataFormatada = agora.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const horaFormatada = agora.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  document.getElementById('data_pedido').value = dataFormatada;
  document.getElementById('hora_pedido').value = horaFormatada;

  // Guarda no localStorage para histórico, se quiser
  localStorage.setItem('data_pedido', dataFormatada);
  localStorage.setItem('hora_pedido', horaFormatada);
}

// ====== Inicialização ======
window.onload = carregarCarrinho;

// Função da Pesquisa
const searchInput = document.getElementById('procurar_menu');

function formaSearch(searchValue) {
  return searchValue
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Ao digitar: (filtragem opcional, se quiser manter)
searchInput.addEventListener('input', (search) => {
  const searchValue = formaSearch(search.target.value);
  const itens = document.querySelectorAll('.categoria_itens');

  itens.forEach(item => {
    const nomeProduto = formaSearch(item.textContent);
    item.style.display = nomeProduto.includes(searchValue) ? 'block' : 'none';
  });
});

// Ao apertar Enter: rola até o produto correspondente
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    const searchValue = formaSearch(searchInput.value);
    if (!searchValue) return;

    const itens = document.querySelectorAll('.categoria_itens');
    let encontrado = false;

    for (const item of itens) {
      const nomeProduto = formaSearch(item.textContent);

      if (nomeProduto.includes(searchValue)) {
        item.scrollIntoView({ behavior: 'smooth', block: 'center' });
        item.style.outline = '3px solid gold'; // destaca o produto encontrado
        setTimeout(() => item.style.outline = 'none', 2000); // remove destaque depois de 2s
        encontrado = true;
        break; // para no primeiro resultado
      }
    }

    if (!encontrado) {
      alert('Produto não encontrado!');
    }
  }
});