# Evidências do estudante

Nome: ____________________  
Turma: ____________________  
Data: 2026-11-30

## Endpoints testados
- `GET /api/health`
- `POST /api/products`
- `GET /api/products/:id`
- `GET /api/products` com filtros, regex, `$exists`, paginação e limites
- `PATCH /api/products/:id` com `$set` e `$inc`
- `DELETE /api/products/:id` (desativação)
- `GET /api/reports/stock-by-category`

## Consultas executadas
- Ativo: `ativo=true`
- Intervalo: `precoMin=100&precoMax=1000`
- Estoque: `estoqueMax=10`
- Regex segura: `termo=notebook`
- Existência da descrição: `somenteComDescricao=true`
- Paginação: `page=1&limit=5` e limite acima de 50 normalizado

## Resultado do aggregation
O pipeline usa `$match` em produtos ativos, `$group` por `categoriaId`, `$lookup` em `categories`, `$project` e `$sort`. O relatório deve retornar estoque e quantidade de produtos ativos por categoria.

## Explain
```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } }).explain("executionStats")
```
Registre na execução real: `executionTimeMillis`, `totalDocsExamined`, `totalKeysExamined` e estágio vencedor do plano. A evidência não contém saída real pois MongoDB não estava disponível no ambiente usado para esta entrega.

## Backup e restauração
```bash
mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" ./backup/avaliacao_nosql_dsm
```
Confirmar restaurando em banco separado e consultando `db.products.countDocuments()` e o relatório agregado. Nunca restaurar sobre produção.
