import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { HttpError } from '../utils/http-error';
import { parsePagination } from '../utils/pagination';
import { buildProductFilter as bpFilter } from '../utils/query-builders';
import { Category } from '../models/category.model';

export async function createProduct(data: Record<string, unknown>) {
  const allowed = ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags'];
  const clean = Object.fromEntries(Object.entries(data).filter(([key]) => allowed.includes(key)));
  if (!mongoose.isValidObjectId(clean.categoriaId as string)) throw new HttpError(400, 'categoriaId inválido.');
  const category = await Category.findById(clean.categoriaId);
  if (!category) throw new HttpError(404, 'Categoria não encontrada.');
  return Product.create(clean);
}

export async function getProductById(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  const product = await Product.findById(id).populate('categoriaId', 'nome descricao ativa');
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  return bpFilter(query) as never;
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  const $set: Record<string, unknown> = {};
  for (const key of ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags']) {
    if (Object.prototype.hasOwnProperty.call(data, key)) $set[key] = data[key];
  }
  const $inc: Record<string, number> = {};
  if (typeof data.estoqueDelta === 'number' && Number.isFinite(data.estoqueDelta)) {
    $inc.estoque = data.estoqueDelta;
  } else if (typeof data.estoqueDelta === 'string' && data.estoqueDelta.trim() !== '' && Number.isFinite(Number(data.estoqueDelta))) {
    $inc.estoque = Number(data.estoqueDelta);
  }

  const update: Record<string, unknown> = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($inc).length) update.$inc = $inc;
  const product = await Product.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function deleteProduct(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  const product = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function listProducts(query: Record<string, unknown>) {
  const page = typeof query.page === 'string' ? query.page : undefined;
  const limit = typeof query.limit === 'string' ? query.limit : undefined;
  const pagination = parsePagination(page, limit);
  const filter = buildProductFilter(query);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ _id: 1 }).skip(pagination.skip).limit(pagination.limit),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

export async function stockByCategory() {
  return Product.aggregate([
    { $match: { ativo: true } },
    { $set: { valorEmEstoque: { $multiply: ['$preco', '$estoque'] } } },
    {
      $group: {
        _id: '$categoriaId',
        totalEstoque: { $sum: '$estoque' },
        totalProdutos: { $sum: 1 },
        valorTotalEstoque: { $sum: '$valorEmEstoque' },
      },
    },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoria' } },
    { $unwind: '$categoria' },
    {
      $project: {
        _id: 0,
        categoriaId: '$_id',
        categoria: '$categoria.nome',
        totalEstoque: 1,
        totalProdutos: 1,
        valorTotalEstoque: 1,
      },
    },
    { $sort: { categoria: 1 } },
  ]);
}
