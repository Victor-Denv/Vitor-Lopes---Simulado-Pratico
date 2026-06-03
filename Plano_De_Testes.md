# Plano de Teste - Sistema de Almoxarifado

## 1. Introdução
Este documento define a estratégia, o escopo e os casos de teste para o Sistema Informatizado de Almoxarifado. O sistema é uma aplicação front-end baseada em HTML, CSS e JavaScript puro, utilizando o `localStorage` do navegador como banco de dados.

## 2. Escopo dos Testes
**O que será testado:**
* Autenticação e Cadastro de Usuários.
* Controle de Acesso Baseado em Papéis (Admin vs. Almoxarife).
* Gestão de Produtos (CRUD).
* Registro de Movimentações (Entrada e Saída) e impacto no estoque.
* Atualização do Dashboard.
* Funcionalidade de filtros e paginação.

**O que NÃO será testado:**
* Integração com back-end ou banco de dados relacional (o sistema opera apenas no `localStorage`).
* Testes de estresse/carga.

## 3. Ambientes de Teste
* **Navegadores:** Google Chrome, Mozilla Firefox, Microsoft Edge (versões mais recentes).
* **Resoluções:** Desktop (1920x1080), Tablet (768x1024), Mobile (360x640).

## 4. Casos de Teste (CTs)

| ID | Módulo | Descrição do Teste | Pré-condições |
|---|---|---|---|
| CT-01 | Autenticação | Fazer login com o usuário padrão `admin`. | O sistema deve criar o admin padrão na inicialização. |
| CT-02 | Autenticação | Tentar login com senha ou usuário incorretos. | N/A |
| CT-03 | Cadastro | Cadastrar um novo usuário tipo `almoxarife` e testar login. | N/A |
| CT-04 | Controle de Acesso | Verificar restrições de tela para o perfil `almoxarife`. | Estar logado como `almoxarife`. |
| CT-05 | Produtos | Adicionar um novo produto. | Estar logado como `admin`. |
| CT-06 | Movimentações | Registrar uma "Saída" de produto maior que o estoque. | Produto com estoque definido. |
| CT-07 | Dashboard | Verificar se os contadores atualizam após nova movimentação. | Estar logado na tela inicial. |
| CT-08 | Filtros/Busca | Filtrar movimentações por tipo (Entrada/Saída). | Existirem movimentações registradas. |