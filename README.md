# Mestre de RPG Gemini - Backend

Este é o servidor backend para a aplicação Mestre de RPG Gemini. Ele gerencia o cadastro e a autenticação de usuários.

## Configuração e Inicialização

Para que a aplicação frontend funcione corretamente (especialmente as telas de Login e Cadastro), o backend **precisa** estar rodando localmente.

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- [npm](https://www.npmjs.com/) (geralmente instalado com o Node.js)
- Um banco de dados PostgreSQL rodando e acessível.

### Passos

1.  **Configurar o Banco de Dados:**
    - Crie um banco de dados PostgreSQL.
    - Crie um arquivo `.env` na raiz deste projeto (no mesmo nível do `server.js`).
    - Adicione a sua string de conexão do PostgreSQL ao arquivo `.env`:
      ```
      DATABASE_URL="postgresql://SEU_USUARIO:SUA_SENHA@SEU_HOST:SUA_PORTA/SEU_BANCO_DE_DADOS"
      ```

2.  **Instalar Dependências:**
    Abra um terminal na pasta do projeto e execute o comando:
    ```bash
    npm install
    ```

3.  **Criar a Tabela de Usuários (Seed):**
    Este comando irá conectar ao seu banco de dados e criar a tabela `users` necessária para o funcionamento.
    ```bash
    npm run seed
    ```

4.  **Iniciar o Servidor:**
    Para iniciar o servidor, execute:
    ```bash
    npm start
    ```

O servidor estará rodando em `http://localhost:3001`. Agora você pode usar a aplicação frontend e as funcionalidades de criar conta e login funcionarão corretamente.
