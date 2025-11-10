# Tutorial de Instalação e Configuração - Mestre de RPG Gemini

Este tutorial guiará você pelo processo de configuração e execução do ambiente de desenvolvimento completo do projeto "Mestre de RPG Gemini" em sua máquina local.

## Visão Geral do Projeto

O projeto é dividido em duas partes principais:
1.  **Frontend:** Uma aplicação web construída com React e TypeScript, que fornece a interface do usuário.
2.  **Backend:** Um servidor Node.js com Express que gerencia a autenticação de usuários (cadastro e login) usando um banco de dados PostgreSQL.

Para que a aplicação funcione completamente, ambas as partes precisam ser configuradas e executadas.

## Pré-requisitos

Antes de começar, certifique-se de que você tem os seguintes softwares instalados em sua máquina:

-   **[Node.js](https://nodejs.org/)**: Versão 18 ou superior. (O npm é instalado automaticamente com o Node.js).
-   **[PostgreSQL](https://www.postgresql.org/download/)**: Um servidor de banco de dados PostgreSQL ativo.
-   **Chave de API do Google Gemini**: Você precisará de uma chave de API válida para usar as funcionalidades de IA. **Você pode obter uma gratuitamente no [Google AI Studio](https://aistudio.google.com/app/apikey).**

## Passo 1: Configuração do Backend

O backend é responsável por gerenciar os dados dos usuários.

1.  **Navegue até o diretório raiz do projeto** em seu terminal.

2.  **Instale as dependências do Node.js:**
    ```bash
    npm install
    ```
    Este comando lerá o arquivo `package.json` e instalará todas as bibliotecas necessárias, como Express, pg e bcrypt.

3.  **Crie e configure o arquivo de ambiente (`.env`):**
    Crie um arquivo chamado `.env` na raiz do projeto. Este arquivo armazenará suas credenciais de forma segura. Adicione as seguintes variáveis a ele:

    ```env
    # 1. String de conexão para o seu banco de dados PostgreSQL
    # Substitua os valores abaixo pelos da sua configuração local
    DATABASE_URL="postgresql://postgres:admin@localhost:5432/rpg_gemini_db"

    # 2. Sua chave de API do Google Gemini
    # OBJETIVO: Cole sua chave de API que você obteve do Google AI Studio aqui.
    # A linha deve se parecer com: API_KEY="AIzaSy...longa_string_de_caracteres"
    API_KEY="COLE_SUA_CHAVE_DE_API_DO_GEMINI_AQUI"
    ```
    - **IMPORTANTE:** Substitua `"COLE_SUA_CHAVE_DE_API_DO_GEMINI_AQUI"` pela sua chave de API real. A aplicação não funcionará sem ela.
    - Se você ainda não tem uma chave, crie uma no [Google AI Studio](https://aistudio.google.com/app/apikey).
    - Lembre-se também de ajustar a `DATABASE_URL` para corresponder à configuração do seu PostgreSQL. O exemplo acima é um ponto de partida comum.

4.  **Inicialize o Banco de Dados (Seed):**
    Este passo é crucial e só precisa ser feito uma vez. Ele criará a tabela `users` necessária no seu banco de dados.
    ```bash
    npm run seed
    ```
    Você deverá ver uma mensagem de sucesso no terminal indicando que a tabela foi criada.

5.  **Inicie o Servidor Backend:**
    ```bash
    npm start
    ```
    Se tudo estiver configurado corretamente, você verá a mensagem: `Servidor rodando na porta 3001`. O backend está agora pronto para receber requisições do frontend. Mantenha este terminal aberto.

## Passo 2: Configuração e Execução do Frontend

O frontend é a interface com a qual o usuário interage.

1.  **Verifique a Conexão com o Backend:**
    O frontend precisa saber onde o backend está rodando. Abra o arquivo `App.tsx` e localize a seguinte linha:
    ```javascript
    const API_URL = 'http://localhost:3001';
    ```
    O valor padrão já está configurado para o servidor backend local. Se você, por algum motivo, rodar seu backend em uma porta diferente, precisará atualizar este valor.

2.  **Execute a Aplicação:**
    Como este projeto foi desenvolvido para um ambiente que compila e serve os arquivos automaticamente (como o AI Studio), a maneira mais simples de rodá-lo localmente é usando um servidor de desenvolvimento.

    - Se você não tiver um, pode usar o `serve`. Primeiro, instale-o globalmente:
      ```bash
      npm install -g serve
      ```
    - Depois, na raiz do projeto, execute:
      ```bash
      serve
      ```
      Ele iniciará um servidor local e lhe dará um endereço (geralmente `http://localhost:3000`).

    - **Alternativamente**, você pode simplesmente abrir o arquivo `index.html` diretamente em seu navegador web (Firefox, Chrome, etc.).

## Conclusão

Com o **backend rodando** no seu terminal e o **frontend aberto** no navegador, a aplicação "Mestre de RPG Gemini" está totalmente funcional.

Você agora pode:
-   Criar uma nova conta de Mestre de Jogo.
-   Fazer login com uma conta existente.
-   Utilizar todas as funcionalidades de criação de campanha e geração de conteúdo com a IA do Gemini.

Bom jogo!
