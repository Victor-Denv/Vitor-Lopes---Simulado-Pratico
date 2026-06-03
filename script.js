// ============================================
// ESTADO DA APLICAÇÃO
// ============================================
let usuarioAutenticado = null;
let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let movimentacoes = JSON.parse(localStorage.getItem('movimentacoes')) || [];

const ITENS_POR_PAGINA_PRODUTOS = 5;
const ITENS_POR_PAGINA_MOVIMENTACOES = 5;
let paginaAtualProdutos = 1;
let paginaAtualMovimentacoes = 1;
let produtosFiltrados = [];
let movimentacoesFiltradas = [];
let produtoEmEdicao = null;

// ============================================
// INICIALIZAÇÃO
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se tem usuário autenticado
    const usuarioSalvo = localStorage.getItem('usuarioAutenticado');
    if (usuarioSalvo) {
        usuarioAutenticado = JSON.parse(usuarioSalvo);
        mostrarTelaPrincipal();
    } else {
        mostrarTelaLogin();
    }

    // Adicionar eventos dos formulários
    document.getElementById('form-login').addEventListener('submit', fazerLogin);
    document.getElementById('form-cadastro').addEventListener('submit', fazerCadastro);
    document.getElementById('form-produto').addEventListener('submit', salvarProduto);
    document.getElementById('form-movimentacao').addEventListener('submit', registrarMovimentacao);
    document.getElementById('form-usuario').addEventListener('submit', salvarUsuario);

    // Criar usuário admin padrão se não existir
    criarAdminPadrao();
});

// ============================================
// LOGIN E CADASTRO
// ============================================
function fazerLogin(e) {
    e.preventDefault();
    
    const usuario = document.getElementById('login-usuario').value.trim();
    const senha = document.getElementById('login-senha').value;
    
    const usuarioEncontrado = usuarios.find(u => u.login === usuario && u.senha === senha);
    
    if (usuarioEncontrado) {
        usuarioAutenticado = usuarioEncontrado;
        localStorage.setItem('usuarioAutenticado', JSON.stringify(usuarioAutenticado));
        mostrarTelaPrincipal();
    } else {
        exibirMensagem('mensagem-login', 'Usuário ou senha incorretos!', 'erro');
    }
}

function fazerCadastro(e) {
    e.preventDefault();
    
    const nome = document.getElementById('cadastro-nome').value.trim();
    const login = document.getElementById('cadastro-usuario').value.trim();
    const senha = document.getElementById('cadastro-senha').value;
    const tipo = document.getElementById('cadastro-tipo').value;
    
    if (usuarios.find(u => u.login === login)) {
        exibirMensagem('mensagem-cadastro', 'Este usuário já existe!', 'erro');
        return;
    }
    
    const novoUsuario = {
        id: Date.now(),
        nome: nome,
        login: login,
        senha: senha,
        tipo: tipo,
        dataCadastro: new Date().toLocaleString('pt-BR')
    };
    
    usuarios.push(novoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    exibirMensagem('mensagem-cadastro', 'Cadastro realizado com sucesso! Faça login.', 'sucesso');
    
    setTimeout(() => {
        voltarLogin();
    }, 2000);
}

function criarAdminPadrao() {
    if (!usuarios.find(u => u.login === 'admin')) {
        const admin = {
            id: 1,
            nome: 'Administrador',
            login: 'admin',
            senha: '123456',
            tipo: 'admin',
            dataCadastro: new Date().toLocaleString('pt-BR')
        };
        usuarios.push(admin);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    }
}

function logout() {
    usuarioAutenticado = null;
    localStorage.removeItem('usuarioAutenticado');
    mostrarTelaLogin();
    document.getElementById('form-login').reset();
}

// ============================================
// NAVEGAÇÃO ENTRE TELAS
// ============================================
function mostrarTelaLogin() {
    document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
    document.getElementById('tela-login').classList.add('ativa');
}

function mostrarTelaCadastro() {
    document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
    document.getElementById('tela-cadastro').classList.add('ativa');
}

function voltarLogin() {
    document.getElementById('form-cadastro').reset();
    mostrarTelaLogin();
}

function mostrarTelaPrincipal() {
    document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
    document.getElementById('tela-principal').classList.add('ativa');
    
    // Atualizar informações do usuário
    atualizarInfoUsuario();
    
    // Mostrar/ocultar menu de usuários baseado no tipo
    if (usuarioAutenticado.tipo === 'admin') {
        document.getElementById('menu-usuarios').style.display = 'block';
    } else {
        document.getElementById('menu-usuarios').style.display = 'none';
    }
    
    // Mostrar/ocultar botão de novo produto baseado no tipo
    const btnNovoProduto = document.getElementById('btn-novo-produto');
    if (usuarioAutenticado.tipo === 'admin') {
        btnNovoProduto.style.display = 'block';
    } else {
        btnNovoProduto.style.display = 'none';
    }
    
    // Carregar dashboard
    mostrarAbaTela('aba-dashboard');
    atualizarDashboard();
}

function atualizarInfoUsuario() {
    const info = `${usuarioAutenticado.nome} (${usuarioAutenticado.tipo === 'admin' ? 'Administrador' : 'Almoxarife'})`;
    document.getElementById('usuario-info').textContent = info;
}

function mostrarAbaTela(abaId) {
    document.querySelectorAll('.aba').forEach(a => a.classList.remove('ativa'));
    document.getElementById(abaId).classList.add('ativa');
    
    // Atualizar menu ativo
    document.querySelectorAll('.menu-lateral a').forEach(a => a.classList.remove('ativo'));
    document.querySelector(`[onclick*="${abaId}"]`).classList.add('ativo');
    
    // Carregar dados específicos da aba
    if (abaId === 'aba-produtos') {
        carregarProdutos();
    } else if (abaId === 'aba-movimentacoes') {
        carregarMovimentacoes();
        carregarComboBoxProdutos();
    } else if (abaId === 'aba-usuarios') {
        carregarUsuarios();
    } else if (abaId === 'aba-dashboard') {
        atualizarDashboard();
    }
}

// ============================================
// DASHBOARD
// ============================================
function atualizarDashboard() {
    // Total de produtos
    document.getElementById('dashboard-total-produtos').textContent = produtos.length;
    
    // Produtos com baixo estoque (< 10)
    const baixoEstoque = produtos.filter(p => p.quantidade < 10).length;
    document.getElementById('dashboard-baixo-estoque').textContent = baixoEstoque;
    
    // Movimentações de hoje
    const hoje = new Date().toLocaleDateString('pt-BR');
    const movHoje = movimentacoes.filter(m => {
        const dataMov = new Date(m.dataHora).toLocaleDateString('pt-BR');
        return dataMov === hoje;
    }).length;
    document.getElementById('dashboard-movimentacoes-hoje').textContent = movHoje;
    
    // Total de usuários
    document.getElementById('dashboard-total-usuarios').textContent = usuarios.length;
}

// ============================================
// PRODUTOS
// ============================================
function abrirFormularioProduto(produtoId = null) {
    if (usuarioAutenticado.tipo !== 'admin') {
        alert('Apenas administradores podem gerenciar produtos!');
        return;
    }
    
    const formulario = document.getElementById('formulario-produto');
    const form = document.getElementById('form-produto');
    
    if (produtoId) {
        const produto = produtos.find(p => p.id === produtoId);
        produtoEmEdicao = produto;
        document.getElementById('titulo-form-produto').textContent = 'Editar Produto';
        document.getElementById('produto-nome').value = produto.nome;
        document.getElementById('produto-descricao').value = produto.descricao;
        document.getElementById('produto-quantidade').value = produto.quantidade;
        document.getElementById('produto-unidade').value = produto.unidade;
    } else {
        produtoEmEdicao = null;
        document.getElementById('titulo-form-produto').textContent = 'Novo Produto';
        form.reset();
    }
    
    formulario.style.display = 'flex';
}

function fecharFormularioProduto() {
    document.getElementById('formulario-produto').style.display = 'none';
    produtoEmEdicao = null;
}

function salvarProduto(e) {
    e.preventDefault();
    
    const nome = document.getElementById('produto-nome').value.trim();
    const descricao = document.getElementById('produto-descricao').value.trim();
    const quantidade = parseInt(document.getElementById('produto-quantidade').value);
    const unidade = document.getElementById('produto-unidade').value.trim();
    
    if (produtoEmEdicao) {
        // Editar existente
        produtoEmEdicao.nome = nome;
        produtoEmEdicao.descricao = descricao;
        produtoEmEdicao.quantidade = quantidade;
        produtoEmEdicao.unidade = unidade;
    } else {
        // Novo produto
        const novoProduto = {
            id: Date.now(),
            nome: nome,
            descricao: descricao,
            quantidade: quantidade,
            unidade: unidade,
            dataCadastro: new Date().toLocaleString('pt-BR')
        };
        produtos.push(novoProduto);
    }
    
    localStorage.setItem('produtos', JSON.stringify(produtos));
    fecharFormularioProduto();
    carregarProdutos();
    atualizarDashboard();
}

function deletarProduto(produtoId) {
    if (usuarioAutenticado.tipo !== 'admin') {
        alert('Apenas administradores podem deletar produtos!');
        return;
    }
    
    if (confirm('Tem certeza que deseja deletar este produto?')) {
        produtos = produtos.filter(p => p.id !== produtoId);
        localStorage.setItem('produtos', JSON.stringify(produtos));
        carregarProdutos();
        atualizarDashboard();
    }
}

function carregarProdutos() {
    produtosFiltrados = [...produtos];
    paginaAtualProdutos = 1;
    exibirProdutos();
}

function aplicarFiltrosProdutos() {
    const nome = document.getElementById('filtro-nome-produto').value.toLowerCase();
    const data = document.getElementById('filtro-data-produto').value;
    
    produtosFiltrados = produtos.filter(p => {
        const nomeMatch = p.nome.toLowerCase().includes(nome);
        let dataMatch = true;
        
        if (data) {
            const dataProduto = new Date(p.dataCadastro).toLocaleDateString('pt-BR');
            const dataFiltro = new Date(data).toLocaleDateString('pt-BR');
            dataMatch = dataProduto === dataFiltro;
        }
        
        return nomeMatch && dataMatch;
    });
    
    paginaAtualProdutos = 1;
    exibirProdutos();
}

function limparFiltrosProdutos() {
    document.getElementById('filtro-nome-produto').value = '';
    document.getElementById('filtro-data-produto').value = '';
    carregarProdutos();
}

function exibirProdutos() {
    const inicio = (paginaAtualProdutos - 1) * ITENS_POR_PAGINA_PRODUTOS;
    const fim = inicio + ITENS_POR_PAGINA_PRODUTOS;
    const produtosPagina = produtosFiltrados.slice(inicio, fim);
    
    const tbody = document.getElementById('corpo-tabela-produtos');
    tbody.innerHTML = '';
    
    produtosPagina.forEach(produto => {
        const estoquoClasse = produto.quantidade < 10 ? 'estoque-alerta' : 'estoque-normal';
        const acoes = usuarioAutenticado.tipo === 'admin' 
            ? `<button onclick="abrirFormularioProduto(${produto.id})" class="btn btn-pequeno btn-editar">Editar</button>
               <button onclick="deletarProduto(${produto.id})" class="btn btn-pequeno btn-deletar">Deletar</button>`
            : '';
        
        const linha = `
            <tr>
                <td>${produto.id}</td>
                <td>${produto.nome}</td>
                <td>${produto.descricao || '-'}</td>
                <td class="${estoquoClasse}">${produto.quantidade}</td>
                <td>${produto.unidade}</td>
                <td>${produto.dataCadastro}</td>
                <td class="tabela-acoes">${acoes}</td>
            </tr>
        `;
        tbody.innerHTML += linha;
    });
    
    if (produtosPagina.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhum produto encontrado</td></tr>';
    }
    
    criarPaginacao('paginacao-produtos', produtosFiltrados.length, ITENS_POR_PAGINA_PRODUTOS, irParaPaginaProdutos);
}

function irParaPaginaProdutos(pagina) {
    paginaAtualProdutos = pagina;
    exibirProdutos();
}

// ============================================
// MOVIMENTAÇÕES
// ============================================
function carregarComboBoxProdutos() {
    const combo = document.getElementById('mov-produto');
    combo.innerHTML = '<option value="">Selecione um produto...</option>';
    
    produtos.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = `${p.nome} (${p.quantidade} ${p.unidade})`;
        combo.appendChild(option);
    });
}

function atualizarEstoqueDisponivel() {
    const produtoId = parseInt(document.getElementById('mov-produto').value);
    const produto = produtos.find(p => p.id === produtoId);
    
    if (produto) {
        document.getElementById('estoque-disponivel').textContent = produto.quantidade;
    } else {
        document.getElementById('estoque-disponivel').textContent = '0';
    }
}

function abrirFormularioMovimentacao() {
    document.getElementById('formulario-movimentacao').style.display = 'flex';
    document.getElementById('form-movimentacao').reset();
    document.getElementById('mensagem-movimentacao').innerHTML = '';
}

function fecharFormularioMovimentacao() {
    document.getElementById('formulario-movimentacao').style.display = 'none';
}

function registrarMovimentacao(e) {
    e.preventDefault();
    
    const produtoId = parseInt(document.getElementById('mov-produto').value);
    const tipo = document.getElementById('mov-tipo').value;
    const quantidade = parseInt(document.getElementById('mov-quantidade').value);
    const observacoes = document.getElementById('mov-observacoes').value.trim();
    
    const produto = produtos.find(p => p.id === produtoId);
    
    if (!produto) {
        exibirMensagem('mensagem-movimentacao', 'Produto não encontrado!', 'erro');
        return;
    }
    
    // VALIDAÇÃO: Se é saída, verificar estoque
    if (tipo === 'saida') {
        if (quantidade > produto.quantidade) {
            exibirMensagem('mensagem-movimentacao', 
                `Quantidade solicitada (${quantidade}) maior que o estoque disponível (${produto.quantidade})!`, 'erro');
            return;
        }
        produto.quantidade -= quantidade;
    } else if (tipo === 'entrada') {
        produto.quantidade += quantidade;
    }
    
    const novaMovimentacao = {
        id: Date.now(),
        produtoId: produtoId,
        produtoNome: produto.nome,
        tipo: tipo,
        quantidade: quantidade,
        dataHora: new Date().toLocaleString('pt-BR'),
        usuario: usuarioAutenticado.nome,
        observacoes: observacoes
    };
    
    movimentacoes.push(novaMovimentacao);
    localStorage.setItem('produtos', JSON.stringify(produtos));
    localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes));
    
    exibirMensagem('mensagem-movimentacao', 'Movimentação registrada com sucesso!', 'sucesso');
    
    setTimeout(() => {
        fecharFormularioMovimentacao();
        carregarMovimentacoes();
        carregarComboBoxProdutos();
        atualizarDashboard();
    }, 1500);
}

function carregarMovimentacoes() {
    movimentacoesFiltradas = [...movimentacoes];
    paginaAtualMovimentacoes = 1;
    exibirMovimentacoes();
}

function aplicarFiltrosMovimentacoes() {
    const data = document.getElementById('filtro-data-movimentacao').value;
    const tipo = document.getElementById('filtro-tipo-movimentacao').value;
    
    movimentacoesFiltradas = movimentacoes.filter(m => {
        let dataMatch = true;
        let tipoMatch = true;
        
        if (data) {
            const dataMov = new Date(m.dataHora).toLocaleDateString('pt-BR');
            const dataFiltro = new Date(data).toLocaleDateString('pt-BR');
            dataMatch = dataMov === dataFiltro;
        }
        
        if (tipo) {
            tipoMatch = m.tipo === tipo;
        }
        
        return dataMatch && tipoMatch;
    });
    
    paginaAtualMovimentacoes = 1;
    exibirMovimentacoes();
}

function limparFiltrosMovimentacoes() {
    document.getElementById('filtro-data-movimentacao').value = '';
    document.getElementById('filtro-tipo-movimentacao').value = '';
    carregarMovimentacoes();
}

function exibirMovimentacoes() {
    const inicio = (paginaAtualMovimentacoes - 1) * ITENS_POR_PAGINA_MOVIMENTACOES;
    const fim = inicio + ITENS_POR_PAGINA_MOVIMENTACOES;
    const movimentacoesPagina = movimentacoesFiltradas.slice(inicio, fim);
    
    const tbody = document.getElementById('corpo-tabela-movimentacoes');
    tbody.innerHTML = '';
    
    movimentacoesPagina.forEach(mov => {
        const tipoClasse = mov.tipo === 'entrada' ? 'estoque-normal' : 'estoque-alerta';
        const tipoTexto = mov.tipo === 'entrada' ? 'Entrada' : 'Saída';
        
        const linha = `
            <tr>
                <td>${mov.id}</td>
                <td>${mov.produtoNome}</td>
                <td><span class="${tipoClasse}">${tipoTexto}</span></td>
                <td>${mov.quantidade}</td>
                <td>${mov.dataHora}</td>
                <td>${mov.usuario}</td>
                <td>${mov.observacoes || '-'}</td>
            </tr>
        `;
        tbody.innerHTML += linha;
    });
    
    if (movimentacoesPagina.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhuma movimentação encontrada</td></tr>';
    }
    
    criarPaginacao('paginacao-movimentacoes', movimentacoesFiltradas.length, ITENS_POR_PAGINA_MOVIMENTACOES, irParaPaginaMovimentacoes);
}

function irParaPaginaMovimentacoes(pagina) {
    paginaAtualMovimentacoes = pagina;
    exibirMovimentacoes();
}

// ============================================
// USUÁRIOS (Apenas Admin)
// ============================================
function abrirFormularioUsuario() {
    document.getElementById('formulario-usuario').style.display = 'flex';
    document.getElementById('form-usuario').reset();
}

function fecharFormularioUsuario() {
    document.getElementById('formulario-usuario').style.display = 'none';
}

function salvarUsuario(e) {
    e.preventDefault();
    
    const nome = document.getElementById('usuario-nome').value.trim();
    const login = document.getElementById('usuario-login').value.trim();
    const senha = document.getElementById('usuario-senha').value;
    const tipo = document.getElementById('usuario-tipo').value;
    
    if (usuarios.find(u => u.login === login)) {
        alert('Este usuário já existe!');
        return;
    }
    
    const novoUsuario = {
        id: Date.now(),
        nome: nome,
        login: login,
        senha: senha,
        tipo: tipo,
        dataCadastro: new Date().toLocaleString('pt-BR')
    };
    
    usuarios.push(novoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    fecharFormularioUsuario();
    carregarUsuarios();
}

function deletarUsuario(usuarioId) {
    if (usuarioId === 1) {
        alert('Não é possível deletar o admin padrão!');
        return;
    }
    
    if (confirm('Tem certeza que deseja deletar este usuário?')) {
        usuarios = usuarios.filter(u => u.id !== usuarioId);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        carregarUsuarios();
    }
}

function carregarUsuarios() {
    const tbody = document.getElementById('corpo-tabela-usuarios');
    tbody.innerHTML = '';
    
    usuarios.forEach(usuario => {
        const tipoTexto = usuario.tipo === 'admin' ? 'Administrador' : 'Almoxarife';
        const acaoDeletar = usuario.id !== 1 
            ? `<button onclick="deletarUsuario(${usuario.id})" class="btn btn-pequeno btn-deletar">Deletar</button>`
            : '';
        
        const linha = `
            <tr>
                <td>${usuario.id}</td>
                <td>${usuario.nome}</td>
                <td>${usuario.login}</td>
                <td>${tipoTexto}</td>
                <td>${usuario.dataCadastro}</td>
                <td class="tabela-acoes">${acaoDeletar}</td>
            </tr>
        `;
        tbody.innerHTML += linha;
    });
}

// ============================================
// UTILITÁRIOS
// ============================================
function exibirMensagem(elementId, mensagem, tipo) {
    const elemento = document.getElementById(elementId);
    elemento.textContent = mensagem;
    elemento.className = 'mensagem ' + tipo;
    
    if (tipo === 'sucesso') {
        setTimeout(() => {
            elemento.className = 'mensagem';
        }, 3000);
    }
}

function criarPaginacao(containerId, totalItens, itensPorPagina, funcaoPagina) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    const totalPaginas = Math.ceil(totalItens / itensPorPagina);
    
    if (totalPaginas <= 1) return;
    
    for (let i = 1; i <= totalPaginas; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.onclick = () => funcaoPagina(i);
        
        if (containerId === 'paginacao-produtos' && i === paginaAtualProdutos) {
            btn.classList.add('ativo');
        } else if (containerId === 'paginacao-movimentacoes' && i === paginaAtualMovimentacoes) {
            btn.classList.add('ativo');
        }
        
        container.appendChild(btn);
    }
}
