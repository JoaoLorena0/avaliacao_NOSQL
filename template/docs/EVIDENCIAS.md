# Evidências do estudante

Nome: ____________________  
Turma: 3º semestre / grupo B  
Data: 2026-11-30

Repositório: https://github.com/JoaoLorena0/avaliacao_NOSQL

## 1. API e CRUD
- Health: `GET /api/health` retornou `200` com `status: ok` e `database: true`.
- POST: produto fictício criado com `201`.
- GET por ID: produto consultado após criação.
- PATCH: preço alterado para `950` e estoque alterado de `8` para `6` usando `$set` e `$inc`.
- DELETE: produto desativado com `ativo: false`.

## 2. Operadores e consultas
- Igualdade: `ativo=true`.
- Comparação/intervalo: `precoMin=100&precoMax=1000`.
- Estoque máximo: `estoqueMax=10`; o conjunto retornou Monitor 24 e Microfone USB.
- Regex: `termo=notebook` retornou Notebook Pro e Notebook Compacto.
- `$exists`: `somenteComDescricao=true&limit=50` retornou os 16 produtos porque a descrição existe em todos.
- $and/$or estão disponíveis no construtor de filtros via combinação de filtros e `$or` do termo.

## 3. Paginação e aggregation
- Paginação testada com `page=1&limit=5`: `total=16`, `totalPages=4`, limit 5.
- Limite testado com `limit=50`.
- Resultado do relatório ativo por categoria:
  - Armazenamento: 91 unidades, 3 produtos.
  - Informática: 16 unidades, 3 produtos.
  - Periféricos: 62 unidades, 3 produtos.
  - Áudio: 46 unidades, 3 produtos.

## 4. Segurança e monitoramento
- `.env` está no `.gitignore`; não há credenciais reais versionadas.
- API aceita somente campos e filtros permitidos; regex é escapada.
- Senha/URI não é exibida nos logs.
- Explain real da consulta `{ ativo: true, preco: { $gte: 100, $lte: 1000 } }`:
  - `executionTimeMillis`: 49
  - `totalDocsExamined`: 0
  - `totalKeysExamined`: 0
  - plano vencedor: `FETCH`
- Índice criado: `{ ativo: 1, preco: 1 }`.

## 5. Backup e restauração
- Comando de backup:
  `mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"`
- Comando de restauração:
  `mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" --drop ./backup/avaliacao_nosql_dsm`
- Confirmação: 17 produtos e 4 categorias restaurados no banco `avaliacao_nosql_dsm_restore`; 21 documentos restaurados no total, 0 falhas.
