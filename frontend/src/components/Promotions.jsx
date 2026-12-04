import { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import BookCover from './BookCover.jsx';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Promotions({ products, onAdd, onDetails }) {
  const featured = products.filter((item) => Number(item.quantidade) > 0).slice(0, 3);
  const [active, setActive] = useState(0);

  useEffect(() => setActive(0), [featured.length]);

  if (featured.length === 0) {
    return (
      <section className="promotions-page" aria-labelledby="promotions-title">
        <div className="promotions-heading"><span className="eyebrow">DA LIVRARIA PARA VOCÊ</span><h1 id="promotions-title">Promoções</h1><p>Novos destaques aparecem aqui conforme os livros são disponibilizados.</p></div>
        <div className="promotions-empty"><Sparkles size={30} aria-hidden="true" /><h2>Ainda não há destaques disponíveis</h2><p>Volte em breve para descobrir os livros do catálogo.</p></div>
      </section>
    );
  }

  const select = (index) => setActive((index + featured.length) % featured.length);

  return (
    <section className="promotions-page" aria-labelledby="promotions-title">
      <div className="promotions-heading"><span className="eyebrow">DA LIVRARIA PARA VOCÊ</span><h1 id="promotions-title">Promoções</h1><p>Destaques selecionados entre os livros disponíveis no catálogo.</p></div>
      <div className="promo-carousel" role="region" aria-roledescription="carrossel" aria-label="Destaques de livros">
        <div className="promo-track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {featured.map((product, index) => (
            <article className="promo-slide" key={product.id} aria-label={`${index + 1} de ${featured.length}`} aria-roledescription="slide">
              <div className="promo-slide__copy">
                <span className="promo-kicker"><Sparkles size={14} aria-hidden="true" /> DESTAQUE DO CATÁLOGO</span>
                <span className="promo-genre">{product.categoria_nome || 'Uma nova leitura'}</span>
                <h2>{product.nome}</h2>
                <p>{product.descricao || 'Descubra este título disponível na Livraria Paraíba.'}</p>
                <div className="promo-price-row"><strong>{currency.format(Number(product.preco) || 0)}</strong><span>{product.quantidade} {Number(product.quantidade) === 1 ? 'unidade disponível' : 'unidades disponíveis'}</span></div>
                <div className="promo-actions">
                  <button type="button" className="button promo-button" onClick={() => onAdd(product)}><ShoppingBag size={16} />Adicionar ao carrinho</button>
                  <button type="button" className="promo-link" onClick={() => onDetails(product)}>Ver detalhes</button>
                </div>
              </div>
              <div className="promo-slide__visual">
                <div className="promo-orbit promo-orbit--one" />
                <div className="promo-orbit promo-orbit--two" />
                <BookCover product={product} alt={`Capa de ${product.nome}`} fallback={<div className="promo-placeholder"><BookOpen size={78} strokeWidth={1.1} aria-hidden="true" /><span>{product.categoria_nome || 'Livraria Paraíba'}</span></div>} />
              </div>
            </article>
          ))}
        </div>
        {featured.length > 1 && (
          <>
            <button className="promo-arrow promo-arrow--previous" type="button" aria-label="Banner anterior" onClick={() => select(active - 1)}><ChevronLeft size={20} /></button>
            <button className="promo-arrow promo-arrow--next" type="button" aria-label="Próximo banner" onClick={() => select(active + 1)}><ChevronRight size={20} /></button>
            <div className="promo-pagination" role="group" aria-label="Selecionar banner">
              {featured.map((product, index) => <button key={product.id} type="button" className={active === index ? 'is-active' : ''} aria-label={`Mostrar banner ${index + 1}`} aria-current={active === index ? 'true' : undefined} onClick={() => select(index)} />)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
