import { useEffect, useState } from 'react';
import { BookOpen, ShoppingBag } from 'lucide-react';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export default function ProductCard({ product, onAdd, onDetails }) {
  const quantity = Number(product.quantidade) || 0;
  const available = quantity > 0;
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [product.imagem]);

  return (
    <article className="store-card">
      <div className="store-card__cover">
        {product.imagem && !imageFailed ? (
          <img src={product.imagem} alt={`Capa de ${product.nome}`} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div className="store-card__placeholder" aria-label="Imagem não cadastrada">
            <BookOpen size={38} strokeWidth={1.35} aria-hidden="true" />
            <span>{product.categoria_nome || 'Livraria Paraíba'}</span>
          </div>
        )}
        <span className={`store-card__availability ${available ? 'is-available' : 'is-unavailable'}`}>
          <span aria-hidden="true" />
          {available ? `${quantity} ${quantity === 1 ? 'unidade' : 'unidades'} disponível${quantity === 1 ? '' : 'is'}` : 'Indisponível'}
        </span>
      </div>

      <div className="store-card__body">
        <span className="store-card__genre">{product.categoria_nome || 'Sem gênero'}</span>
        <h3><button type="button" className="store-card__title" onClick={() => onDetails(product)}>{product.nome}</button></h3>
        <p className="store-card__description">{product.descricao || 'Consulte a livraria para saber mais sobre este título.'}</p>
        <div className="store-card__purchase">
          <strong>{currency.format(Number(product.preco) || 0)}</strong>
          <button type="button" onClick={() => onAdd(product)} disabled={!available}>
            <ShoppingBag size={16} aria-hidden="true" />
            {available ? 'Adicionar' : 'Sem estoque'}
          </button>
        </div>
      </div>
    </article>
  );
}
