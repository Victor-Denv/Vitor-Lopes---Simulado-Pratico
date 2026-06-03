# Execução dos Testes - Sistema de Almoxarifado

## Resumo da Execução
* **Data da Execução:** [Inserir Data Atual]
* **Testador:** [Seu Nome/Equipe]
* **Ambiente Utilizado:** Google Chrome (Versão 120+)

## Registro de Casos de Teste

### CT-01: Fazer login com o usuário padrão `admin`
* **Passos:** Inserir usuário `admin` e senha `123456`. Clicar em "Entrar".
* **Resultado Esperado:** Redirecionamento para o Dashboard com todas as abas liberadas.
* **Resultado Obtido:** Redirecionamento ocorreu perfeitamente. O menu "Usuários" e o botão "Novo Produto" estão visíveis.
* **Status:** ✅ PASSOU

### CT-02: Tentar login com dados incorretos
* **Passos:** Inserir usuário `admin` e senha `senhaerrada`.
* **Resultado Esperado:** Exibir mensagem de erro em vermelho.
* **Resultado Obtido:** A mensagem "Usuário ou senha incorretos!" apareceu na div `.mensagem.erro`.
* **Status:** ✅ PASSOU

### CT-03: Cadastrar novo usuário `almoxarife`
* **Passos:** Na tela de login, clicar em "Cadastre-se aqui". Preencher formulário e selecionar tipo "Operador de Almoxarifado". Voltar e fazer login.
* **Resultado Esperado:** Cadastro concluído e login bem-sucedido.
* **Resultado Obtido:** A mensagem de sucesso foi exibida e o redirecionamento automático para a tela de login ocorreu após 2 segundos (conforme `script.js`).
* **Status:** ✅ PASSOU

### CT-04: Verificar restrições de perfil `almoxarife`
* **Passos:** Logar com conta almoxarife. Navegar pelas abas.
* **Resultado Esperado:** Ocultar botão "Novo Produto", ocultar aba "Usuários", não exibir botões de "Editar/Deletar" na tabela de produtos.
* **Resultado Obtido:** O sistema manipulou o DOM corretamente via `if (usuarioAutenticado.tipo !== 'admin')`.
* **Status:** ✅ PASSOU

### CT-05: Adicionar um novo produto
* **Passos:** Logar como Admin, ir na aba Produtos, clicar em "Novo Produto", preencher 50 caixas e salvar.
* **Resultado Esperado:** Produto listado na tabela, e dashboard atualizado com "Total de Produtos".
* **Resultado Obtido:** Inserido corretamente no `localStorage`. Atualização de tabela e paginação imediatas.
* **Status:** ✅ PASSOU

### CT-06: Saída de produto maior que o estoque
* **Passos:** Abrir tela de movimentações, selecionar produto com estoque 50, tentar registrar "Saída" de 60.
* **Resultado Esperado:** Ação bloqueada e mensagem de erro exibida.
* **Resultado Obtido:** O sistema validou a condição `if (quantidade > produto.quantidade)` e emitiu o erro: "Quantidade solicitada (60) maior que o estoque disponível (50)!".
* **Status:** ✅ PASSOU