import mongoose from 'mongoose';

/** Filtros explícitos por query strings permitidas, com regex escapada e operadores validados.
 */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildProductFilter(query: Record<string, unknown>) {
  const filter: Record<string, unknown> = {};

  if (typeof query.ativo === 'string' && ['true', 'false'].includes(query.ativo)) {
    filter.ativo = query.ativo === 'true';
  }
  if (typeof query.categoriaId === 'string' && mongoose.isValidObjectId(query.categoriaId)) {
    filter.categoriaId = new mongoose.Types.ObjectId(query.categoriaId);
  }

  const preco: Record<string, number> = {};
  if (typeof query.precoMin === 'string' && Number.isFinite(Number(query.precoMin))) preco.$gte = Number(query.precoMin);
  if (typeof query.precoMax === 'string' && Number.isFinite(Number(query.precoMax))) preco.$lte = Number(query.precoMax);
  if (Object.keys(preco).length) filter.preco = preco;

  if (typeof query.estoqueMin === 'string' && Number.isFinite(Number(query.estoqueMin))) {
    filter.estoque = { ...(filter.estoque as Record<string, number> | undefined), $gte: Number(query.estoqueMin) };
  }
  if (typeof query.estoqueMax === 'string' && Number.isFinite(Number(query.estoqueMax))) {
    filter.estoque = { ...(filter.estoque as Record<string, number> | undefined), $lte: Number(query.estoqueMax) };
  }

  if (typeof query.termo === 'string' && query.termo.trim()) {
    const termo = escapeRegex(query.termo.trim()).slice(0, 100);
    filter.$or = [{ nome: { $regex: termo, $options: 'i' } }, { descricao: { $regex: termo, $options: 'i' } }];
  }
  if (typeof query.somenteComDescricao === 'string' && ['true', 'false'].includes(query.somenteComDescricao)) {
    filter.descricao = { $exists: query.somenteComDescricao === 'true' };
  }

  if (query.modo === 'ou') {
    const orConditions: Record<string, unknown>[] = [];
    if (typeof filter.ativo === 'boolean') orConditions.push({ ativo: filter.ativo });
    if (filter.preco) orConditions.push({ preco: filter.preco });
    if (orConditions.length) {
      delete filter.ativo;
      delete filter.preco;
      filter.$or = orConditions;
    }
  }

  return filter;
}
