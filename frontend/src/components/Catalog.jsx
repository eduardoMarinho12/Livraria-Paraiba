import { useMemo, useState } from 'react';
import { BookOpen, LibraryBig, Search, X } from 'lucide-react';
import ProductCard from './ProductCard.jsx';

export default function Catalog({
  products,
  categories,
  featuredProducts = [],
  query,
  category,
  loading,
  error,
  onQueryChange,
  onCategoryChange,
  onAddToCart,
  onDetails,
}) {
  const [discoveryFilter, setDiscoveryFilter] = useState('all');
  const visibleProducts = useMemo(() => {
    let result = [...products];

    if (discoveryFilter === 'featured') {
      const featuredIds = new Set(featuredProducts.map((product) => String(product.id)));
      result = result.filter((product) => featuredIds.has(String(product.id)));
    } else if (discoveryFilter === 'promotion') {
      result = result.filter((product) => {
        const price = Number(product.preco);
        const promoPrice = Number(product.preco_promocional);
        return product.promocao_ativa === true || product.em_promocao === true || (promoPrice > 0 && promoPrice < price);
      });
    } else if (discoveryFilter === 'best-rated') {
      result = result.filter((product) => {
        const rating = Number(product.avaliacao_media ?? product.media_avaliacao ?? product.rating);
        return Number.isFinite(rating) && rating > 0;
      }).sort((a, b) => Number(b.avaliacao_media ?? b.media_avaliacao ?? b.rating) - Number(a.avaliacao_media ?? a.media_avaliacao ?? a.rating));
    } else if (discoveryFilter === 'price-low') {
      result.sort((a, b) => Number(a.preco) - Number(b.preco));
    } else if (discoveryFilter === 'price-high') {
      result.sort((a, b) => Number(b.preco) - Number(a.preco));
    }

    return result;
  }, [discoveryFilter, featuredProducts, products]);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">A SUA PRÓXIMA LEITURA COMEÇA AQUI</span>
          <h1>Histórias que<br /><em>ficam com você.</em></h1>
          <p>Encontre novos mundos entre as páginas do nosso catálogo.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun" />
          <div className="book-stack"><i /><i /><i /><i /></div>
          <span className="hero-leaf">✳</span>
        </div>
        <label className="hero-search">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">Buscar livros</span>
          <input
            type="search"
            placeholder="Busque por título ou descrição..."
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query && <button type="button" aria-label="Limpar busca" onClick={() => onQueryChange('')}><X size={16} /></button>}
        </label>
      </section>

      <section className="catalog-section" id="catalogo" aria-labelledby="catalog-title">
        <div className="catalog-head">
          <div>
            <span className="eyebrow">ESCOLHIDOS PARA VOCÊ</span>
            <h2 id="catalog-title">Nosso catálogo</h2>
          </div>
          <div className="catalog-head__tools">
            <span className="result-count" aria-live="polite">
              {loading ? 'Atualizando catálogo…' : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'título' : 'títulos'}`}
            </span>
            <label className="catalog-select-wrap">
              <span className="sr-only">Filtrar por gênero</span>
              <select className="catalog-select" value={category} onChange={(event) => onCategoryChange(event.target.value)}>
                <option value="">Todos os gêneros</option>
                {categories.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}
              </select>
            </label>
            <label className="catalog-select-wrap catalog-select-wrap--browse">
              <span className="sr-only">Ordenar ou filtrar catálogo</span>
              <select className="catalog-select" value={discoveryFilter} onChange={(event) => setDiscoveryFilter(event.target.value)}>
                <option value="all">Todos os livros</option>
                <option value="best-rated">Mais bem avaliados</option>
                <option value="price-low">Menor preço</option>
                <option value="price-high">Maior preço</option>
                <option value="featured">Destaques</option>
                <option value="promotion">Promoção</option>
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <div className="catalog-message catalog-message--error" role="alert">
            <LibraryBig size={28} aria-hidden="true" />
            <h3>Não foi possível carregar o catálogo</h3>
            <p>{error}</p>
          </div>
        ) : loading && products.length === 0 ? (
          <div className="catalog-message" role="status"><span className="loading-dot" />Carregando livros da livraria…</div>
        ) : visibleProducts.length > 0 ? (
          <div className="store-grid">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={onAddToCart} onDetails={onDetails} />)}
          </div>
        ) : (
          <div className="catalog-message">
            <BookOpen size={30} aria-hidden="true" />
            <h3>{discoveryFilter === 'promotion' ? 'Nenhuma promoção cadastrada' : discoveryFilter === 'best-rated' ? 'Ainda não há livros avaliados' : discoveryFilter === 'featured' ? 'Nenhum destaque disponível' : query || category ? 'Nenhum livro encontrado' : 'As prateleiras estão sendo preparadas'}</h3>
            <p>{discoveryFilter === 'promotion' ? 'As promoções aparecerão aqui quando forem cadastradas.' : discoveryFilter === 'best-rated' ? 'As avaliações dos leitores aparecerão aqui quando estiverem disponíveis.' : discoveryFilter === 'featured' ? 'Os livros selecionados como destaques aparecerão aqui.' : query || category ? 'Tente outra busca ou escolha outro gênero.' : 'Os livros cadastrados pela livraria aparecerão aqui.'}</p>
          </div>
        )}
      </section>
    </>
  );
}
