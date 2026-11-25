import { BookOpen, LibraryBig, Search, X } from 'lucide-react';
import ProductCard from './ProductCard.jsx';

export default function Catalog({
  products,
  categories,
  query,
  category,
  loading,
  error,
  onQueryChange,
  onCategoryChange,
  onAddToCart,
  onDetails,
}) {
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
          <span className="result-count" aria-live="polite">
            {loading ? 'Atualizando catálogo…' : `${products.length} ${products.length === 1 ? 'título' : 'títulos'}`}
          </span>
        </div>

        {categories.length > 0 && (
          <nav className="filters" aria-label="Filtrar livros por gênero">
            <button type="button" className={!category ? 'filter active' : 'filter'} aria-pressed={!category} onClick={() => onCategoryChange('')}>Todos</button>
            {categories.map((item) => (
              <button
                type="button"
                key={item.id}
                className={String(category) === String(item.id) ? 'filter active' : 'filter'}
                aria-pressed={String(category) === String(item.id)}
                onClick={() => onCategoryChange(String(item.id))}
              >
                {item.nome}
              </button>
            ))}
          </nav>
        )}

        {error ? (
          <div className="catalog-message catalog-message--error" role="alert">
            <LibraryBig size={28} aria-hidden="true" />
            <h3>Não foi possível carregar o catálogo</h3>
            <p>{error}</p>
          </div>
        ) : loading && products.length === 0 ? (
          <div className="catalog-message" role="status"><span className="loading-dot" />Carregando livros da livraria…</div>
        ) : products.length > 0 ? (
          <div className="store-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAddToCart} onDetails={onDetails} />)}
          </div>
        ) : (
          <div className="catalog-message">
            <BookOpen size={30} aria-hidden="true" />
            <h3>{query || category ? 'Nenhum livro encontrado' : 'As prateleiras estão sendo preparadas'}</h3>
            <p>{query || category ? 'Tente outra busca ou escolha um gênero diferente.' : 'Os livros cadastrados pela livraria aparecerão aqui.'}</p>
          </div>
        )}
      </section>
    </>
  );
}
