import { Schema, model } from 'mongoose';

// Validações, normalização e índices utilizados pelas operações da API.
// A referência para Category demonstra o relacionamento referencing.
const productSchema = new Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    descricao: { type: String, trim: true, maxlength: 500 },
    preco: {
      type: Number,
      required: true,
      min: [0, 'Preço não pode ser negativo.'],
      validate: { validator: Number.isFinite, message: 'Preço inválido.' },
    },
    estoque: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Estoque não pode ser negativo.'],
      validate: { validator: Number.isInteger, message: 'Estoque deve ser inteiro.' },
    },
    ativo: { type: Boolean, default: true },
    categoriaId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true },
);

productSchema.index({ categoriaId: 1, ativo: 1, preco: 1 });
productSchema.index({ ativo: 1, preco: 1 });
productSchema.index({ nome: 'text', descricao: 'text', tags: 'text' });
export const Product = model('Product', productSchema);
