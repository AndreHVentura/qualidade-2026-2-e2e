
# API de alunos, disciplinas e matrículas — Testes E2E

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.64.1-2EAD33?logo=playwright&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Testes](https://img.shields.io/badge/Testes_E2E-30_aprovados-success)
![Atividade](https://img.shields.io/badge/Atividade_2-17%2F17-success)

## Sumário

- [Apresentação](#apresentação)
- [Objetivos](#objetivos)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Arquitetura da aplicação](#arquitetura-da-aplicação)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Pré-requisitos e instalação](#pré-requisitos-e-instalação)
- [Suíte original — Laboratório REST](#suíte-original--laboratório-rest)
- [Atividade 2 — Testes End-to-End](#atividade-2--testes-end-to-end)
- [Matriz de rastreabilidade](#matriz-de-rastreabilidade)
- [Estratégia de testes](#estratégia-de-testes)
- [Isolamento do ambiente](#isolamento-do-ambiente)
- [Executando os testes](#executando-os-testes)
- [Resultados obtidos](#resultados-obtidos)
- [Relatórios e diagnóstico](#relatórios-e-diagnóstico)
- [Execução manual da aplicação](#execução-manual-da-aplicação)
- [Desenvolvimento da API](#desenvolvimento-da-api)
- [Limitações e trabalhos futuros](#limitações-e-trabalhos-futuros)
- [Conclusão](#conclusão)
- [Referências e créditos](#referências-e-créditos)

---

## Apresentação

Projeto didático desenvolvido no contexto da disciplina de Qualidade de Software, do curso de Desenvolvimento de Software Multiplataforma da Fatec Jacareí.

A aplicação disponibiliza uma API REST desenvolvida com Express e TypeScript, integrada a um banco de dados PostgreSQL, permitindo cadastrar alunos, disciplinas e matrículas.

O projeto possui duas interfaces web:

- **Laboratório REST (`front/`):** permite selecionar operações, editar caminhos e corpos JSON, enviar requisições e visualizar respostas HTTP.
- **Cadastro de alunos (`atividade/`):** interface dedicada ao cadastro e à listagem de alunos por meio dos campos RA e Nome.

A Atividade 2 consiste na implementação de uma suíte automatizada de testes End-to-End para a interface de cadastro de alunos, utilizando Playwright e TypeScript.

A implementação preserva o código-fonte da aplicação e a suíte original disponibilizada pelo professor, acrescentando um ambiente de testes independente.

---

## Objetivos

### Objetivo geral

Desenvolver uma suíte de testes End-to-End capaz de validar os comportamentos funcionais da interface de cadastro de alunos, exercitando a integração real entre frontend, API e banco de dados.

### Objetivos específicos

- Automatizar os fluxos de interação do usuário com a interface.
- Validar o cadastro e a listagem de alunos.
- Verificar a atualização dinâmica da tabela.
- Validar os campos obrigatórios do formulário.
- Verificar a rejeição de valores inválidos.
- Validar o tratamento de registros duplicados.
- Verificar a persistência dos dados após recarregar a página.
- Garantir o isolamento dos dados utilizados nos testes.
- Desenvolver cenários independentes e reproduzíveis.
- Gerar relatórios e evidências automatizadas.
- Preservar a funcionalidade da suíte original do projeto.

---

## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| Node.js 24 | Ambiente de execução JavaScript |
| TypeScript | Desenvolvimento e tipagem dos testes e da API |
| Playwright Test | Automação de testes End-to-End |
| Chromium | Navegador utilizado na execução dos testes |
| Express | Desenvolvimento da API REST |
| PostgreSQL 18 | Banco de dados relacional |
| HTML5 | Estrutura das interfaces |
| CSS3 | Estilização das interfaces |
| JavaScript | Comportamento e integração do frontend |
| Nginx | Servidor web e proxy reverso |
| Docker | Conteinerização dos serviços |
| Docker Compose | Orquestração dos ambientes |
| Git e GitHub | Controle de versão e publicação |

---

## Arquitetura da aplicação

Os testes End-to-End exercitam o fluxo completo da aplicação, desde a interação do usuário no navegador até a persistência dos dados no PostgreSQL.

```mermaid
flowchart LR
    A[Playwright Test] --> B[Chromium]
    B --> C[Interface Web]
    C --> D[Nginx]
    D --> E[API REST - Express]
    E --> F[(PostgreSQL)]
    F --> E
    E --> D
    D --> C
```

### Fluxo de cadastro de alunos

```mermaid
sequenceDiagram
    participant U as Usuário / Playwright
    participant F as Frontend
    participant N as Nginx
    participant A as API REST
    participant B as PostgreSQL

    U->>F: Preenche RA e Nome
    U->>F: Clica em Cadastrar

    F->>F: Valida os campos

    alt Dados válidos
        F->>N: POST /api/students
        N->>A: Encaminha requisição
        A->>B: Persiste o aluno
        B-->>A: Resultado da operação
        A-->>N: Resposta HTTP
        N-->>F: Resposta HTTP

        alt Cadastro bem-sucedido
            F->>F: Exibe mensagem de sucesso
            F->>F: Limpa os campos
            F->>N: GET /api/students
            N->>A: Consulta alunos
            A->>B: Busca registros
            B-->>A: Lista de alunos
            A-->>N: Lista atualizada
            N-->>F: Lista atualizada
            F->>F: Atualiza a tabela
        else Cadastro rejeitado
            F->>F: Exibe mensagem de erro
            F->>F: Mantém os campos preenchidos
        end
    else Dados inválidos
        F->>F: Bloqueia o envio
        F->>F: Apresenta validação
    end
```

A API e o banco de dados utilizados nos testes são reais.

Não são utilizados mocks para substituir os serviços da aplicação.

---

## Estrutura do projeto

```text
qualidade-2026-2-e2e/
│
├── atividade/
│   ├── app.js
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── README.md
│   └── style.css
│
├── database/
│   ├── Dockerfile
│   ├── init.sql
│   └── seed.sql
│
├── e2e/
│   ├── laboratorio.spec.ts
│   ├── support.ts
│   ├── run.cjs
│   ├── tsconfig.json
│   └── README.md
│
├── e2e-atividade/
│   ├── students.spec.ts
│   ├── support.ts
│   ├── run.cjs
│   └── tsconfig.json
│
├── front/
│
├── server/
│
├── .env.example
├── .gitignore
├── compose.yml
├── compose.e2e.yml
├── compose.e2e.atividade.yml
├── playwright.config.ts
├── playwright.atividade.config.ts
├── package.json
├── package-lock.json
└── README.md
```

### Arquivos implementados na Atividade 2

| Arquivo | Responsabilidade |
| --- | --- |
| `e2e-atividade/students.spec.ts` | Implementação dos 17 cenários de testes E2E |
| `e2e-atividade/support.ts` | Fixtures, preparação do banco e funções auxiliares |
| `e2e-atividade/run.cjs` | Orquestração da execução automatizada |
| `e2e-atividade/tsconfig.json` | Configuração da verificação de tipos |
| `compose.e2e.atividade.yml` | Ambiente Docker exclusivo da atividade |
| `playwright.atividade.config.ts` | Configuração da suíte Playwright |

### Arquivos atualizados

| Arquivo | Alteração |
| --- | --- |
| `package.json` | Inclusão dos comandos da nova suíte |
| `.gitignore` | Exclusão dos artefatos temporários gerados pelos testes |
| `README.md` | Documentação da implementação e dos resultados |

Os diretórios `atividade/`, `database/`, `front/`, `server/` e `e2e/` foram preservados.

---

## Pré-requisitos e instalação

### Requisitos

- Git.
- Node.js 24.
- npm.
- Docker em execução com contêineres Linux.
- Docker Compose com suporte ao comando `up --wait`.
- Porta local `18080` disponível para a suíte original.
- Porta local `18081` disponível para a suíte da atividade.

### Clonar o repositório

```bash
git clone https://github.com/AndreHVentura/qualidade-2026-2-e2e.git

cd qualidade-2026-2-e2e
```

### Instalar as dependências

Na raiz do projeto, execute:

```bash
npm ci
```

### Instalar o navegador Chromium

```bash
npx playwright install chromium
```

### Verificar o ambiente

```bash
node -v
npm -v
docker --version
docker compose version
docker ps
npx playwright --version
```

O Docker deve estar em execução antes de iniciar os testes.

---

## Suíte original — Laboratório REST

A suíte original está localizada no diretório `e2e/` e utiliza a interface disponibilizada em `front/`.

Os cenários que enviam requisições exercitam o caminho completo entre navegador, interface web, Nginx, API Express e PostgreSQL.

A suíte também verifica comportamentos locais da interface, como a preparação da requisição e o bloqueio de JSON inválido antes do envio.

### Cenários originais

| Grupo | Casos | Verificações |
| --- | ---: | --- |
| Cadastro pela interface | 1 | Cadastro de aluno e resposta HTTP 201 |
| Preparação da requisição | 1 | Método, caminho, corpo e prévia do JSON |
| Listagens | 3 | Alunos, disciplinas e matrículas |
| Buscas | 3 | Consulta individual dos recursos |
| Fluxo completo | 1 | Cadastro, matrícula e persistência |
| Erros HTTP | 3 | Respostas 400, 404 e 409 |
| Validação local | 1 | Bloqueio e correção de JSON inválido |
| **Total** | **13** | |

No fluxo completo, o teste utiliza o ID da disciplina retornado pela API para registrar a matrícula.

A consulta após recarregar a página verifica a persistência dos registros no servidor.

### Executar a suíte original

```bash
npm run test:e2e
```

Resultado esperado:

```text
Running 13 tests using 1 worker

13 passed
```

### Comandos disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm run test:e2e` | Executar a suíte original |
| `npm run test:e2e -- --headed` | Executar com navegador visível |
| `npm run test:e2e -- --grep "matricula"` | Filtrar cenários |
| `npm run test:e2e:list` | Listar os testes |
| `npm run test:e2e:typecheck` | Verificar a tipagem |
| `npm run test:e2e:report` | Abrir o relatório HTML |

A referência operacional da suíte original está disponível em [e2e/README.md](e2e/README.md).

---

## Atividade 2 — Testes End-to-End

A suíte desenvolvida para a atividade está localizada no diretório `e2e-atividade/`.

Seu objetivo é validar os comportamentos funcionais da interface de cadastro de alunos disponibilizada em `atividade/`.

A implementação contempla os dez cenários obrigatórios definidos na atividade, distribuídos em 17 testes automatizados.

### E2E-01 — Listagem inicial

Verifica se os alunos existentes no banco de dados são apresentados corretamente ao acessar a interface.

Asserções:

- Visibilidade da tabela.
- Quantidade esperada de registros.
- Exibição dos valores de RA.
- Exibição dos nomes dos alunos.

### E2E-02 — Cadastro válido

Verifica se um aluno com dados válidos pode ser cadastrado pela interface.

Asserções:

- Mensagem de sucesso.
- Estado visual de sucesso.
- Exibição do novo aluno na tabela.
- Aumento da quantidade de registros.

### E2E-03 — Atualização sem recarregamento

Verifica se a tabela é atualizada automaticamente após o cadastro.

Asserções:

- Ausência do aluno antes do cadastro.
- Exibição do novo aluno após o cadastro.
- Atualização da quantidade de registros.
- Ausência de navegação ou recarregamento da página.

### E2E-04 — Limpeza do formulário

Verifica o comportamento dos campos após um cadastro bem-sucedido.

Asserções:

- Campo RA vazio.
- Campo Nome vazio.
- Foco retornado ao campo RA.
- Formulário disponível para um novo cadastro.

### E2E-05 — Persistência dos dados

Verifica se o aluno cadastrado continua disponível após recarregar a página.

Asserções:

- Exibição do aluno antes do recarregamento.
- Exibição do aluno após o recarregamento.
- Manutenção dos dados cadastrados.
- Quantidade esperada de registros.

### E2E-06 — Campos obrigatórios

Verifica se o formulário impede o cadastro quando os campos obrigatórios não são preenchidos.

Cenários:

- RA vazio.
- Nome vazio.
- Ambos os campos vazios.

### E2E-07 — Validação de RA

Verifica a rejeição de valores inválidos para o RA.

| Valor | Condição |
| --- | --- |
| `-1` | Número negativo |
| `0` | Número igual a zero |
| `123.5` | Número decimal |
| `2147483648` | Superior ao limite máximo permitido |

O limite máximo considerado é `2147483647`.

### E2E-08 — Validação de nome

Verifica a rejeição de nomes com menos de três caracteres válidos.

| Valor | Condição |
| --- | --- |
| `A` | Um caractere |
| `AB` | Dois caracteres |
| `  AB  ` | Menos de três caracteres após remover espaços |

### E2E-09 — RA duplicado

Verifica se o sistema rejeita o cadastro de um aluno com RA já existente.

Asserções:

- Resposta HTTP 409.
- Exibição de mensagem de erro.
- Manutenção dos campos preenchidos.
- Preservação do registro original.
- Ausência de registro duplicado.
- Persistência da integridade dos dados após recarregar a página.

### E2E-10 — Lista vazia

Verifica o comportamento da interface quando não existem alunos cadastrados.

Asserções:

- Exibição da mensagem `Nenhum aluno cadastrado.`
- Ausência de linhas de alunos.
- Visibilidade da tabela.

---

## Matriz de rastreabilidade

A matriz relaciona os requisitos funcionais da atividade aos respectivos cenários automatizados.

| ID | Requisito | Testes | Resultado |
| --- | --- | ---: | --- |
| E2E-01 | Exibir alunos cadastrados inicialmente | 1 | Aprovado |
| E2E-02 | Cadastrar aluno válido e exibir sucesso | 1 | Aprovado |
| E2E-03 | Atualizar a tabela sem recarregar | 1 | Aprovado |
| E2E-04 | Limpar os campos após cadastro | 1 | Aprovado |
| E2E-05 | Persistir dados após recarregar | 1 | Aprovado |
| E2E-06 | Impedir cadastro com campos obrigatórios vazios | 3 | Aprovado |
| E2E-07 | Rejeitar valores inválidos de RA | 4 | Aprovado |
| E2E-08 | Rejeitar nomes inválidos | 3 | Aprovado |
| E2E-09 | Rejeitar RA duplicado e preservar os campos | 1 | Aprovado |
| E2E-10 | Exibir mensagem de lista vazia | 1 | Aprovado |
| | **Total** | **17** | **100%** |

### Distribuição dos testes

```mermaid
pie showData
    title Distribuição dos 17 testes E2E
    "Listagem inicial" : 1
    "Cadastro válido" : 1
    "Atualização da tabela" : 1
    "Limpeza do formulário" : 1
    "Persistência" : 1
    "Campos obrigatórios" : 3
    "Validação de RA" : 4
    "Validação de nome" : 3
    "RA duplicado" : 1
    "Lista vazia" : 1
```

Todos os dez requisitos obrigatórios possuem cenários automatizados correspondentes.

---

## Estratégia de testes

### Testes de ponta a ponta

Os testes simulam as ações de um usuário real, utilizando o navegador Chromium.

As operações de cadastro são realizadas por meio do preenchimento dos campos e do clique no botão de cadastro.

As requisições são processadas pela API real e os dados são armazenados no PostgreSQL.

### Fixtures e funções auxiliares

O arquivo `e2e-atividade/support.ts` centraliza a infraestrutura compartilhada pelos testes.

Entre suas responsabilidades estão:

- Preparar o estado inicial do banco.
- Restaurar os dados utilizados nos cenários.
- Disponibilizar os registros iniciais esperados.
- Preencher os campos do formulário.
- Localizar elementos da interface.
- Realizar cadastros pela interface.
- Aguardar o carregamento da listagem.
- Limpar os registros quando necessário.

A centralização reduz a duplicação de código e facilita a manutenção dos testes.

### Seletores acessíveis

Os testes utilizam seletores baseados em labels, papéis semânticos e atributos `data-testid`.

Exemplos:

```typescript
page.getByLabel("RA", { exact: true });

page.getByLabel("Nome", { exact: true });

page.getByTestId("students-table");

page.getByTestId("form-message");

page.getByRole("cell", {
  name: String(ra),
  exact: true,
});
```

A opção `exact: true` evita correspondências ambíguas entre os elementos da interface.

### Asserções

As verificações utilizam as asserções disponibilizadas pelo Playwright.

```typescript
await expect(element).toBeVisible();

await expect(element).toHaveText(message);

await expect(element).toHaveValue("");

await expect(element).toHaveCount(0);

await expect(element).toBeFocused();

await expect(element).toBeEnabled();
```

Além das respostas HTTP, são verificados os comportamentos observáveis pelo usuário.

### Sincronização

Os testes aguardam condições observáveis da interface e respostas HTTP reais.

Não são utilizadas pausas fixas com `waitForTimeout()`.

Exemplo de sincronização:

```typescript
const responsePromise = page.waitForResponse(
  (response) =>
    new URL(response.url()).pathname === "/api/students" &&
    response.request().method() === "POST",
);

await submitButton(page).click();

const response = await responsePromise;
```

Essa abordagem evita dependência de tempos arbitrários de espera.

### Validação de entradas inválidas

Os cenários de validação verificam:

- Estado de validade dos campos.
- Mensagens de validação.
- Manutenção dos valores preenchidos.
- Bloqueio do envio de requisições inválidas.
- Ausência de alterações na quantidade de alunos.
- Ausência de persistência indevida após recarregar a página.

### Independência dos testes

Cada cenário é executado a partir de um estado conhecido do banco de dados.

A suíte utiliza um único worker, sem execução paralela e sem novas tentativas automáticas.

A repetição da suíte completa e a execução individual dos cenários de RA duplicado e lista vazia foram utilizadas como verificações adicionais de independência e repetibilidade.

---

## Isolamento do ambiente

A atividade possui uma configuração Docker Compose exclusiva, definida em `compose.e2e.atividade.yml`.

Os ambientes de demonstração, laboratório e atividade são independentes.

| Característica | Demonstração | Laboratório E2E | Atividade E2E |
| --- | --- | --- | --- |
| Compose | `compose.yml` | `compose.e2e.yml` | `compose.e2e.atividade.yml` |
| Projeto Docker | `aula4` | `aula4-e2e` | `aula4-e2e-atividade` |
| Banco | Configurado no `.env` | `aula4_e2e` | `aula4_e2e_atividade` |
| Frontend | `front/` e `atividade/` | `front/` | `atividade/` |
| Porta web | 8080 e 8081* | 18080 | 18081 |
| Armazenamento | Persistente | Temporário | Temporário |

\* Portas padrão do arquivo `.env.example`.

### Arquitetura do ambiente de testes

```mermaid
flowchart TD
    P[Playwright - Chromium]

    subgraph Docker["Docker: aula4-e2e-atividade"]
        F[Nginx - atividade]
        A[API Express - Node.js 24]
        D[(PostgreSQL 18)]
        T[Armazenamento temporário - tmpfs]

        F --> A
        A --> D
        D --- T
    end

    P -->|127.0.0.1:18081| F
```

### Características do isolamento

- Banco de dados exclusivo.
- Rede Docker exclusiva.
- Armazenamento temporário com `tmpfs`.
- Porta do PostgreSQL não publicada no host.
- Credenciais próprias do ambiente de testes.
- Ausência de dependência das configurações do `.env`.
- Ausência de compartilhamento do volume da demonstração.
- Restauração dos dados antes dos cenários.
- Remoção dos contêineres após a execução.

Os scripts `database/init.sql` e `database/seed.sql` são utilizados na preparação inicial do banco.

Dessa forma, os testes podem criar, consultar e remover registros sem comprometer os dados utilizados no ambiente de demonstração.

---

## Executando os testes

### Executar a suíte completa da atividade

Na raiz do projeto:

```bash
npm run test:e2e:atividade
```

Não é necessário iniciar a aplicação manualmente.

O script `e2e-atividade/run.cjs` é responsável por:

1. Preparar o ambiente exclusivo da atividade.
2. Remover contêineres remanescentes.
3. Construir as imagens Docker.
4. Inicializar banco, API e frontend.
5. Aguardar os healthchecks.
6. Executar os testes no Chromium.
7. Gerar relatórios e evidências.
8. Salvar os logs dos serviços.
9. Remover os contêineres e a rede temporária.

```mermaid
flowchart TD
    A[Iniciar execução] --> B[Preparar ambiente Docker]
    B --> C[Construir imagens]
    C --> D[Inicializar serviços]
    D --> E[Aguardar healthchecks]
    E --> F[Executar testes Playwright]
    F --> G[Gerar relatórios e logs]
    G --> H[Remover ambiente temporário]
    H --> I[Finalizar execução]
```

### Resultado esperado

```text
Running 17 tests using 1 worker

17 passed
```

### Comandos disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm run test:e2e:atividade` | Executar a suíte completa |
| `npm run test:e2e:atividade:list` | Listar os cenários |
| `npm run test:e2e:atividade:typecheck` | Verificar a tipagem |
| `npm run test:e2e:atividade:report` | Abrir o relatório HTML |
| `npm run test:e2e:atividade -- --headed` | Executar com navegador visível |
| `npm run test:e2e:atividade -- --repeat-each=2` | Executar cada teste duas vezes |
| `npm run test:e2e:atividade -- --grep "rejeita RA duplicado"` | Executar o cenário de duplicidade |
| `npm run test:e2e:atividade -- --grep "não existem alunos cadastrados"` | Executar o cenário de lista vazia |

### Verificação da tipagem

```bash
npm run test:e2e:atividade:typecheck
```

### Listagem dos testes

```bash
npm run test:e2e:atividade:list
```

Resultado esperado:

```text
Total: 17 tests in 1 file
```

### Verificação da configuração Docker

```bash
docker compose -f compose.e2e.atividade.yml config
```

### Verificação de repetibilidade

```bash
npm run test:e2e:atividade -- --repeat-each=2
```

Resultado esperado:

```text
Running 34 tests using 1 worker

34 passed
```

### Execução individual

RA duplicado:

```bash
npm run test:e2e:atividade -- --grep "rejeita RA duplicado"
```

Lista vazia:

```bash
npm run test:e2e:atividade -- --grep "não existem alunos cadastrados"
```

Os cenários podem ser executados individualmente, sem depender da execução dos testes anteriores.

---

## Resultados obtidos

Os testes foram executados em 28 de novembro de 2026, utilizando Playwright e Chromium.

### Resultado consolidado

| Indicador | Resultado |
| --- | ---: |
| Requisitos obrigatórios | 10 |
| Requisitos contemplados | 10 |
| Testes implementados | 17 |
| Testes da atividade aprovados | 17 |
| Testes originais aprovados | 13 |
| Total de testes distintos aprovados | 30 |
| Falhas na execução final | 0 |
| Taxa de aprovação | 100% |
| Cobertura dos cenários obrigatórios | 100% |

### Histórico das execuções

| Execução | Aprovados | Reprovados | Tempo |
| --- | ---: | ---: | ---: |
| Primeira execução da atividade | 2 | 15 | 49,4s |
| Execução após correção dos seletores | 17 | 0 | 31,0s |
| Execução repetida da atividade | 34 | 0 | 55,6s |
| RA duplicado individualmente | 1 | 0 | 3,9s |
| Lista vazia individualmente | 1 | 0 | 4,1s |
| Suíte original | 13 | 0 | 19,2s |

Os tempos correspondem às execuções registradas pelo Playwright e podem variar conforme o ambiente.

A execução repetida representa duas execuções de cada um dos 17 testes, e não 34 cenários distintos.

### Evolução da implementação

Durante a primeira execução, 15 testes apresentaram falhas relacionadas à ambiguidade na localização do campo RA.

O seletor inicialmente utilizado era:

```typescript
page.getByLabel("RA");
```

A correspondência parcial permitia localizar mais de um elemento, provocando uma violação do modo estrito do Playwright.

A correção consistiu na utilização de correspondência exata:

```typescript
page.getByLabel("RA", { exact: true });
```

A mesma estratégia foi aplicada aos demais seletores de campos do formulário.

Após a correção, os 17 testes foram aprovados sem alterações nas regras de negócio da aplicação.

### Comparação dos resultados

```mermaid
xychart-beta
    title "Evolução dos testes E2E"
    x-axis ["Primeira execução", "Execução corrigida"]
    y-axis "Testes aprovados" 0 --> 17
    bar [2, 17]
```

### Validações complementares

| Verificação | Resultado |
| --- | --- |
| Configuração Docker Compose | Aprovado |
| Inicialização dos serviços | Aprovado |
| Healthchecks dos contêineres | Aprovado |
| Typecheck da atividade | Aprovado |
| Typecheck original | Aprovado |
| Descoberta dos 17 testes | Aprovado |
| Repetibilidade da suíte | Aprovado |
| Execução isolada de RA duplicado | Aprovado |
| Execução isolada de lista vazia | Aprovado |
| Preservação da suíte original | Aprovado |
| Remoção automática dos contêineres | Aprovado |
| Exclusão dos artefatos pelo Git | Aprovado |

### Evidência da execução

Resultado da suíte da atividade:

```text
Running 17 tests using 1 worker

17 passed (31.0s)
```

Resultado da execução repetida:

```text
Running 34 tests using 1 worker

34 passed (55.6s)
```

Resultado da suíte original:

```text
Running 13 tests using 1 worker

13 passed (19.2s)
```

---

## Relatórios e diagnóstico

O Playwright gera relatórios HTML que permitem consultar os resultados dos cenários executados.

### Relatório da atividade

```bash
npm run test:e2e:atividade:report
```

Também é possível executar:

```bash
npx playwright show-report playwright-report-atividade
```

### Relatório original

```bash
npm run test:e2e:report
```

Mantenha o terminal aberto enquanto consulta o relatório.

Pressione `Ctrl+C` para encerrar o servidor do relatório.

### Artefatos gerados

| Diretório ou arquivo | Conteúdo |
| --- | --- |
| `playwright-report-atividade/index.html` | Relatório HTML da atividade |
| `test-results-atividade/` | Evidências dos testes da atividade |
| `test-results-atividade/.last-run.json` | Estado da última execução |
| `e2e-atividade-artifacts/compose.log` | Logs dos serviços da atividade |
| `playwright-report/index.html` | Relatório da suíte original |
| `test-results/` | Evidências da suíte original |
| `e2e-artifacts/compose.log` | Logs da suíte original |

Os relatórios e artefatos temporários são gerados automaticamente e estão configurados no `.gitignore`.

Eles não precisam ser versionados no repositório.

### Diagnóstico de falhas

O trace do Playwright permite analisar:

- Ações executadas no navegador.
- Estado dos elementos da página.
- Requisições HTTP.
- Respostas da aplicação.
- Capturas da interface.
- Informações sobre as falhas.

Para abrir um trace:

```bash
npx playwright show-trace "caminho/para/trace.zip"
```

### Encerramento manual do ambiente

Caso uma execução seja interrompida à força e os contêineres permaneçam ativos, execute:

```bash
docker compose -f compose.e2e.atividade.yml -p aula4-e2e-atividade down --remove-orphans
```

Para encerrar o ambiente original:

```bash
docker compose -f compose.e2e.yml -p aula4-e2e down --remove-orphans
```

Esses comandos são destinados exclusivamente aos respectivos ambientes de testes.

---

## Execução manual da aplicação

A aplicação também pode ser executada manualmente, independentemente das suítes automatizadas.

Caso o arquivo `.env` ainda não exista, copie `.env.example`.

No PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

Execute:

```bash
docker compose up -d --build
```

### Endereços disponíveis

Considerando as portas do arquivo de exemplo:

| Serviço | Endereço |
| --- | --- |
| Laboratório REST | http://localhost:8080 |
| Cadastro de alunos | http://localhost:8081 |
| API de alunos | http://localhost:3002/api/students |
| PostgreSQL | localhost:5433 |

### Executar somente o frontend da atividade

```bash
docker compose up --build -d atividade
```

Acesse:

http://localhost:8081

A interface carrega a lista de alunos ao abrir a página.

O formulário envia o RA e o nome para `POST /api/students`.

Após um cadastro bem-sucedido, os campos são limpos e a lista é atualizada por `GET /api/students`, sem recarregar a página.

Os dois frontends compartilham a mesma API e o mesmo banco no ambiente manual.

### Encerrar a aplicação

```bash
docker compose down
```

Os dados do ambiente manual são mantidos no volume `aula4_database_data`.

Para mais informações sobre a interface e seus seletores, consulte [atividade/README.md](atividade/README.md).

---

## Desenvolvimento da API

Na pasta `server`, execute:

```bash
npm ci
npm run typecheck
npm run build
```

Para executar a API localmente, ajuste as variáveis `DB_*` do `.env` para apontar para um PostgreSQL acessível pela máquina.

Com o banco do Compose, utilize:

```env
DB_HOST=127.0.0.1
DB_PORT=5433
```

Para desenvolvimento:

```bash
npm run dev
```

Para executar após a compilação:

```bash
npm start
```

As dependências da raiz do projeto são destinadas aos testes E2E.

As dependências do diretório `server/` pertencem à API.

---

## Limitações e trabalhos futuros

A implementação concentra-se nos dez cenários funcionais obrigatórios definidos para a Atividade 2.

A aprovação de todos os testes não representa cobertura integral de todas as possibilidades de comportamento da aplicação.

Não fazem parte do escopo atual:

- Testes de carga e desempenho.
- Testes de concorrência.
- Testes em Firefox e WebKit.
- Testes de compatibilidade com dispositivos móveis.
- Testes abrangentes de segurança.
- Testes de todas as combinações possíveis de entradas.
- Simulação de indisponibilidade da API ou do banco.
- Testes automatizados de acessibilidade.

Como possíveis evoluções, destacam-se:

- Integração com GitHub Actions.
- Execução automatizada em pipelines de CI/CD.
- Ampliação da cobertura de navegadores.
- Implementação de testes de desempenho.
- Ampliação dos cenários de validação.
- Geração automatizada de evidências em pipelines.

---

## Conclusão

A implementação da Atividade 2 permitiu aplicar conceitos de qualidade de software por meio da automação de testes End-to-End.

A suíte desenvolvida contempla os dez cenários obrigatórios, distribuídos em 17 testes automatizados.

Os resultados demonstraram:

- Validação dos comportamentos funcionais esperados.
- Integração real entre frontend, API e banco de dados.
- Isolamento do ambiente de testes.
- Repetibilidade da execução.
- Execução individual dos cenários selecionados.
- Preservação dos dados do ambiente de demonstração.
- Ausência de alterações nas regras de negócio.
- Preservação da suíte original disponibilizada pelo professor.

Todos os 17 testes da atividade foram aprovados, assim como os 13 testes originais do laboratório.

A utilização de Playwright, TypeScript e Docker permitiu desenvolver uma solução automatizada, organizada, reproduzível e de fácil manutenção.

---

## Referências e créditos

### Informações acadêmicas

- **Instituição:** Fatec Jacareí.
- **Curso:** Desenvolvimento de Software Multiplataforma.
- **Disciplina:** Qualidade de Software.
- **Atividade:** Atividade 2 — Testes End-to-End.
- **Aluno:** André Henrique Ventura.
- **Semestre letivo:** 2026/2.

### Repositório original

Projeto didático disponibilizado pelo professor Arley Souza:

https://github.com/arleysouza/qualidade-2026-2-e2e

### Repositório da atividade

https://github.com/AndreHVentura/qualidade-2026-2-e2e

### Documentação técnica

- [Playwright](https://playwright.dev/docs/intro)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Node.js](https://nodejs.org/docs/latest/api/)
- [Docker](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Express](https://expressjs.com/)
- [Nginx](https://nginx.org/en/docs/)
