# Comu-Libro 📚

Sistema de gestão para bibliotecas comunitárias, desenvolvido como parte de uma atividade extensionista do curso de Análise e Desenvolvimento de Sistemas.

O objetivo principal deste projeto é modernizar o funcionamento de bibliotecas comunitárias, substituindo controles manuais por uma solução automatizada, gratuita e de código aberto que possa ser facilmente replicada.

> **Situação:** em desenvolvimento. Ambiente configurado; módulos de negócio ainda não implementados.

## Funcionalidades previstas

- Cadastro de livros (com código de tombo) e de leitores (com número de carteirinha)
- Empréstimo, devolução e renovação, com controle de atrasos (sem multa)
- Histórico de movimentações que não pode ser alterado
- Importação do acervo por planilha CSV
- Backup e restauração do banco em um único arquivo
- Login de operadores, com perfis de administrador e operador
- Acessibilidade: uso pelo teclado, três tamanhos de texto e alto contraste

## Tecnologias

- [Electron](https://www.electronjs.org/) + [Electron Forge](https://www.electronforge.io/) com Vite
- TypeScript
- SQLite com [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)

O aplicativo funciona **totalmente offline**, com um único arquivo de banco local. É destinado a **Windows 10 e 11**.

## Como rodar em desenvolvimento

Pré-requisitos: [Node.js](https://nodejs.org/) 24 e npm.

```bash
git clone https://github.com/roqueandre/community-libro-web.git
cd community-libro-web
npm ci
npm start
```

### Scripts

| Comando             | O que faz                                     |
| ------------------- | --------------------------------------------- |
| `npm start`         | Abre o aplicativo em modo de desenvolvimento  |
| `npm run typecheck` | Verifica os tipos do TypeScript               |
| `npm run lint`      | Verifica o estilo e possíveis erros no código |
| `npm run format`    | Formata o código com o Prettier               |
| `npm run package`   | Gera o aplicativo empacotado em `out/`        |
| `npm run make`      | Gera o instalador em `out/make/`              |

O instalador do Windows é gerado automaticamente pelo GitHub Actions.

## Onde ficam os dados

O banco `biblioteca.db` fica na pasta de dados do usuário, fora da pasta de instalação, para que atualizações do programa não apaguem os dados:

- Windows: `%APPDATA%\Comu-Libro\biblioteca.db`
- Linux: `~/.config/Comu-Libro/biblioteca.db`

Nunca versione arquivos de banco com dados reais (eles já estão no `.gitignore`).

## Estrutura planejada

```
src/main/db        conexão, migrações e acesso ao banco
src/main/services  regras de negócio (empréstimo, renovação, devolução, CSV, login)
src/preload        ponte segura entre a interface e o processo principal
src/renderer       telas
docs/              documentação do projeto e protótipo de interface
```

## Documentação

A pasta [`docs/`](docs/) contém o cronograma, os requisitos, os casos de uso, o modelo de dados e o protótipo de interface.

## Licença

Distribuído sob a licença [MIT](LICENSE). Você pode usar, copiar, modificar e redistribuir livremente, inclusive em outras bibliotecas comunitárias.
