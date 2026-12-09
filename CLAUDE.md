# Biblioteca Comunitária – contexto do projeto

Atividade extensionista do curso de Análise e Desenvolvimento de Sistemas (autor: André).
Responda sempre em português do Brasil. Prazo final do projeto: 04/01/2027.

## O que é
Sistema de gestão **gratuito e de código aberto** para uma biblioteca comunitária (600 a 900 exemplares, hoje controlada em cadernos e fichas de papel). Cadastro de livros e leitores, empréstimo, devolução e renovação, com foco em acessibilidade e usabilidade, treinamento dos voluntários e replicação em outras comunidades.

## Decisões já tomadas
- **Stack:** Electron + TypeScript + SQLite (`better-sqlite3`), aplicativo desktop **offline**, um único arquivo de banco local.
- **Alvo de execução:** Windows 10/11. **O desenvolvimento é feito em Linux**, então o instalador do Windows deve ser gerado em um runner `windows-latest` do GitHub Actions (ou com Wine), e testado em Windows 10 limpo.
- **Licença livre:** MIT (sugerida; confirmar com o autor antes de criar o arquivo LICENSE).
- Datas em texto ISO; `date('now','localtime')`; operações que mexem em mais de uma tabela usam transação.
- Regras de negócio ficam no processo principal (`src/main/services`). A interface só chama funções expostas pelo preload (`contextIsolation` ligado), nunca acessa o banco direto.

## Regras de negócio (resumo; detalhes em `docs/`)
- Cada leitor pode ter **1 empréstimo ativo** por vez.
- Prazo de **7 dias**; cada renovação soma **+7 dias**; máximo de **2 renovações** (21 dias).
- **Sem multa.** Atraso gera *pendência*, que bloqueia novos empréstimos até a devolução. O atraso é **calculado** (data prevista < hoje), nunca gravado.
- **Livro vencido não pode ser renovado.**
- Só livros `DISPONIVEL` e leitores ativos podem emprestar.
- Código de **tombo** único (é o código próprio do acervo); número da **carteirinha** único.
- Leitor menor de 18 anos exige nome do responsável.
- **Nada é apagado, só inativado** (livros, leitores, operadores). Nunca inativar o último administrador.
- Importação do acervo por **CSV** (separador `;`): importa só as linhas válidas, nunca sobrescreve livros existentes.
- Login para operadores (senha com hash + salt), perfis ADMINISTRADOR e OPERADOR.
- **Histórico imutável** de movimentações (data, hora, operador, leitor, livro), protegido por gatilhos que bloqueiam UPDATE e DELETE. Opção de exibir leitores só com primeiro nome e inicial do sobrenome (LGPD).
- Backup e restauração de um único arquivo.

## Modelo de dados
Tabelas: `usuario` (o leitor), `livro`, `emprestimo` (índices únicos parciais: 1 ativo por leitor e 1 ativo por livro), `operador`, `movimentacao` (`ON DELETE RESTRICT` + gatilhos). O documento completo está em `docs/modelo-de-dados` (exportar do Claude Docs).

## Estrutura de pastas alvo
```
src/main/db        conexão, migrações (schema.sql), repositórios
src/main/services  emprestar, renovar, devolver, importar CSV, login
src/preload        ponte segura
src/renderer       telas (reaproveitar docs/prototipo/index.html)
docs/              documentos exportados e o protótipo
```

## Protótipo aprovado como referência de interface
`docs/prototipo/index.html` é um protótipo HTML autocontido (dados fictícios) com as telas: login, início, emprestar, devolver/renovar, atrasos, livros, leitores, histórico, cadastros, importação CSV, backup e operadores. Acessibilidade: teclado, 3 tamanhos de texto, alto contraste, estados com ícone + texto. Reaproveitar textos, fluxos e mensagens de erro.

## Etapa atual: configurar o ambiente de desenvolvimento
Objetivo: Electron + TypeScript + SQLite funcionando, repositório organizado e licença livre.
1. Gerar o projeto com `npm create electron-app@latest` (template `vite-typescript`) em pasta temporária e copiar para este repositório (o gerador recusa pasta não vazia).
2. `npm install better-sqlite3` e `npm install -D @types/better-sqlite3`. Se der `NODE_MODULE_VERSION`, usar `npx electron-rebuild`. Se o build não resolver o módulo, marcá-lo como `external` em `vite.main.config.ts`.
3. Teste de fumaça: abrir `biblioteca.db` em `app.getPath('userData')`, criar tabela, inserir e ler uma linha.
4. Criar `.gitignore` (node_modules, out, .vite, dist, *.db, *.db-journal), `README.md` e `LICENSE`. Nunca versionar banco com dados reais.
5. Configurar ESLint e Prettier; criar workflow do GitHub Actions que roda `npm run make` em `windows-latest`.
6. Fluxo de Git: `main` sempre funcionando, uma branch por tarefa, commits curtos no imperativo.

Critério de pronto: `npm start` abre a janela, o SQLite grava e lê, o instalador do Windows é gerado no Actions, e `LICENSE`, `README` e `.gitignore` estão no GitHub.

## Próxima etapa
Transformar o Modelo de Dados em `src/main/db/schema.sql` (tabelas, índices únicos, gatilhos) com um executor de migrações, e implementar os serviços de negócio com testes.
