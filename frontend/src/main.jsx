import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertCircle, ArrowLeftRight, BookOpen, CheckCircle2, ChevronRight,
  Edit2, LayoutDashboard, LogIn, LogOut, Menu, Package, Plus,
  ShoppingBag, Tags, Trash2, User, X,
} from 'lucide-react';
import Catalog from './components/Catalog.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Promotions from './components/Promotions.jsx';
import BookCover from './components/BookCover.jsx';
import './style.css';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace(/\/$/, '');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const GUEST_CART_KEY = 'lp-cart:guest';

function readCart(storageKey) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('lp-token') || '');
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState('catalog');
  const [modal, setModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [cart, setCart] = useState(() => token ? [] : readCart(GUEST_CART_KEY));
  const [cartStorageKey, setCartStorageKey] = useState(() => token ? null : GUEST_CART_KEY);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [productForm, setProductForm] = useState({ nome: '', descricao: '', preco: '', quantidade: 0, imagem: '', categoria_id: '' });
  const [catForm, setCatForm] = useState({ nome: '', descricao: '' });
  const [moveForm, setMoveForm] = useState({ produto_id: '', tipo: 'entrada', quantidade: 1 });
  const [authForm, setAuthForm] = useState({ nome: '', email: '', senha: '' });
  const [authMode, setAuthMode] = useState('login');
  const [stats, setStats] = useState({});
  const [movements, setMovements] = useState([]);
  const [stock, setStock] = useState([]);
  const requestId = useRef(0);
  const activeCartStorageKey = user?.id ? 'lp-cart:user:' + user.id : token ? null : GUEST_CART_KEY;

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    const data = response.status === 204 ? null : await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.error || 'Não foi possível concluir a solicitação.');
    return data;
  }, [token]);

  const notify = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3200);
  }, []);

  const refreshStoreData = useCallback(async () => {
    try {
      const [items, genres] = await Promise.all([request('/products'), request('/categories')]);
      setCatalogProducts(items);
      setCategories(genres);
      setCatalogLoaded(true);
    } catch (error) {
      setCatalogError(error.message);
    }
  }, [request]);

  const loadCatalog = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('categoria', category);
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const result = await request(`/products${params.size ? `?${params}` : ''}`);
      if (currentRequest === requestId.current) setProducts(result);
    } catch (error) {
      if (currentRequest === requestId.current) setCatalogError(error.message);
    } finally {
      if (currentRequest === requestId.current) setCatalogLoading(false);
    }
  }, [category, query, request]);

  const loadAdmin = useCallback(async () => {
    if (user?.tipo_usuario !== 'administrador') return;
    try {
      const [positions, history, summary, items, genres] = await Promise.all([
        request('/stock'), request('/stock/movements'), request('/dashboard'),
        request('/products'), request('/categories'),
      ]);
      setStock(positions);
      setMovements(history);
      setStats(summary);
      setProducts(items);
      setCategories(genres);
    } catch (error) {
      notify(error.message);
    }
  }, [notify, request, user]);

  useEffect(() => { refreshStoreData(); }, [refreshStoreData]);
  useEffect(() => {
    const timeout = window.setTimeout(loadCatalog, 220);
    return () => window.clearTimeout(timeout);
  }, [loadCatalog]);
  useEffect(() => { loadAdmin(); }, [loadAdmin]);
  useEffect(() => {
    if (!token || user) return;
    request('/auth/me').then(setUser).catch(() => {
      localStorage.removeItem('lp-token');
      setToken('');
    });
  }, [request, token, user]);
  useEffect(() => {
    if (cartStorageKey === activeCartStorageKey) return;
    setCart(activeCartStorageKey ? readCart(activeCartStorageKey) : []);
    setCartStorageKey(activeCartStorageKey);
    setCartOpen(false);
  }, [activeCartStorageKey, cartStorageKey]);
  useEffect(() => {
    if (!activeCartStorageKey || cartStorageKey !== activeCartStorageKey) return;
    localStorage.setItem(activeCartStorageKey, JSON.stringify(cart));
  }, [activeCartStorageKey, cart, cartStorageKey]);
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      if (cartOpen) setCartOpen(false);
      else if (modal) setModal('');
      else if (detail) setDetail(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [cartOpen, detail, modal]);
  useEffect(() => {
    if (!catalogLoaded) return;
    const liveProducts = new Map(catalogProducts.map((item) => [String(item.id), item]));
    setCart((current) => current.flatMap((item) => {
      const live = liveProducts.get(String(item.id));
      const available = Number(live?.quantidade) || 0;
      if (!live || available < 1) return [];
      return [{ ...live, cartQuantity: Math.min(item.cartQuantity || 1, available) }];
    }));
  }, [catalogLoaded, catalogProducts, cartStorageKey]);

  const admin = user?.tipo_usuario === 'administrador';
  const recentProducts = useMemo(() => [...products]
    .sort((a, b) => (Date.parse(b.data_criacao) - Date.parse(a.data_criacao)) || (Number(b.id) - Number(a.id)))
    .slice(0, 6), [products]);
  const availableCategories = useMemo(() => {
    const activeIds = new Set(catalogProducts.filter((item) => Number(item.quantidade) > 0).map((item) => String(item.categoria_id)));
    return categories.filter((item) => activeIds.has(String(item.id)));
  }, [categories, catalogProducts]);
  const visibleCart = cartStorageKey === activeCartStorageKey ? cart : [];
  const cartCount = visibleCart.reduce((sum, item) => sum + (Number(item.cartQuantity) || 0), 0);

  const reloadAfterCatalogChange = async () => {
    await Promise.all([refreshStoreData(), loadAdmin()]);
    await loadCatalog();
  };

  const addToCart = (item) => {
    const available = Number(item.quantidade) || 0;
    const existing = visibleCart.find((line) => String(line.id) === String(item.id));
    if (existing?.cartQuantity >= available) {
      notify('Você já adicionou todas as unidades disponíveis.');
      return;
    }
    setCart((current) => {
      const currentCart = cartStorageKey === activeCartStorageKey ? current : [];
      const found = currentCart.find((line) => String(line.id) === String(item.id));
      return found
        ? currentCart.map((line) => String(line.id) === String(item.id) ? { ...line, cartQuantity: Math.min(line.cartQuantity + 1, available) } : line)
        : [...currentCart, { ...item, cartQuantity: 1 }];
    });
    notify(`${item.nome} adicionado ao carrinho.`);
  };

  const changeCartQuantity = (id, quantity) => {
    if (quantity < 1) {
      setCart((current) => (cartStorageKey === activeCartStorageKey ? current : []).filter((item) => String(item.id) !== String(id)));
      return;
    }
    const product = catalogProducts.find((item) => String(item.id) === String(id));
    if (!product) return;
    setCart((current) => (cartStorageKey === activeCartStorageKey ? current : []).map((item) => String(item.id) === String(id)
      ? { ...item, cartQuantity: Math.min(quantity, Number(product.quantidade)) }
      : item));
  };

  const removeFromCart = (id) => setCart((current) => (cartStorageKey === activeCartStorageKey ? current : []).filter((item) => String(item.id) !== String(id)));
  const changePage = (nextPage) => { setPage(nextPage); setMobile(false); };

  const submitAuth = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const path = authMode === 'login' ? '/auth/login' : '/auth/register';
      const data = await request(path, { method: 'POST', body: JSON.stringify(authForm) });
      if (data.token) {
        localStorage.setItem('lp-token', data.token);
        setToken(data.token);
        setUser(data.user);
        setPage(data.user.tipo_usuario === 'administrador' ? 'dashboard' : 'catalog');
        notify('Bem-vindo à Livraria Paraíba!');
      } else {
        notify('Conta criada. Agora entre com seu email e senha.');
        setAuthMode('login');
      }
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try { await request('/auth/logout', { method: 'POST' }); } catch { /* A sessão local será encerrada mesmo se a API estiver indisponível. */ }
    localStorage.removeItem('lp-token');
    setToken('');
    setUser(null);
    setPage('catalog');
    notify('Você saiu da sua conta.');
  };

  const startProduct = (item = null) => {
    setEditing(item);
    setProductForm(item
      ? { ...item, categoria_id: String(item.categoria_id) }
      : { nome: '', descricao: '', preco: '', quantidade: 0, imagem: '', categoria_id: categories[0]?.id || '' });
    setModal('product');
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const body = { ...productForm, preco: Number(productForm.preco), quantidade: Number(productForm.quantidade), categoria_id: Number(productForm.categoria_id) };
      await request(`/products${editing ? `/${editing.id}` : ''}`, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(body) });
      setModal('');
      setEditing(null);
      notify(editing ? 'Produto atualizado.' : 'Produto cadastrado.');
      await reloadAfterCatalogChange();
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (item) => {
    if (!window.confirm(`Excluir “${item.nome}” e o histórico de movimentações de estoque associado? Esta ação não pode ser desfeita.`)) return;
    try {
      await request(`/products/${item.id}`, { method: 'DELETE' });
      notify('Produto excluído.');
      await reloadAfterCatalogChange();
    } catch (error) { notify(error.message); }
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    try {
      await request(`/categories${editing ? `/${editing.id}` : ''}`, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(catForm) });
      setModal('');
      notify('Categoria salva.');
      await reloadAfterCatalogChange();
    } catch (error) { notify(error.message); }
  };

  const deleteCategory = async (item) => {
    if (!window.confirm(`Excluir a categoria ${item.nome}?`)) return;
    try {
      await request(`/categories/${item.id}`, { method: 'DELETE' });
      notify('Categoria removida.');
      await reloadAfterCatalogChange();
    } catch (error) { notify(error.message); }
  };

  const moveStock = async (event) => {
    event.preventDefault();
    try {
      await request('/stock/movement', {
        method: 'POST',
        body: JSON.stringify({ ...moveForm, quantidade: Number(moveForm.quantidade), produto_id: Number(moveForm.produto_id) }),
      });
      setModal('');
      notify('Estoque atualizado e movimentação registrada.');
      await reloadAfterCatalogChange();
    } catch (error) { notify(error.message); }
  };

  const nav = [['dashboard', 'Visão geral', LayoutDashboard], ['products', 'Produtos', Package], ['categories', 'Categorias', Tags], ['stock', 'Estoque', ArrowLeftRight]];

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => changePage('catalog')} aria-label="Livraria Paraíba, início">
          <img className="brand-logo" src="/logo.jpeg" alt="" />
          <span>Livraria <b>Paraíba</b></span>
        </button>
        <nav className="topnav" aria-label="Navegação principal">
          <button className={!admin || page === 'catalog' ? 'selected' : ''} type="button" onClick={() => { setCategory(''); changePage('catalog'); }}>Catálogo</button>
          <button className={page === 'promotions' ? 'selected' : ''} type="button" onClick={() => changePage('promotions')}>Promoções</button>
          {admin && <button type="button" onClick={() => changePage('dashboard')}>Administração</button>}
        </nav>
        <div className="top-actions">
          <button className="cart-trigger" type="button" aria-label={`Abrir carrinho, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`} onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} aria-hidden="true" />
            <span>Carrinho</span>
            <b aria-hidden="true">{cartCount}</b>
          </button>
          {user ? (
            <>
              <span className="user-pill"><User size={16} />{user.nome.split(' ')[0]}</span>
              <button className="icon-btn" type="button" onClick={logout} title="Sair" aria-label="Sair da conta"><LogOut size={18} /></button>
            </>
          ) : (
            <button className="button dark small login-button" type="button" aria-label="Entrar na conta" onClick={() => setModal('auth')}><User size={16} />Entrar</button>
          )}
          <button className="icon-btn mobile-toggle" type="button" aria-label={mobile ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />}</button>
        </div>
      </header>

      {mobile && !admin && (
        <nav className="mobile-store-nav" aria-label="Navegação principal">
          <button type="button" onClick={() => { setCategory(''); changePage('catalog'); }}>Catálogo</button>
          <button type="button" onClick={() => changePage('promotions')}>Promoções</button>
        </nav>
      )}

      {admin && (
        <aside className={`sidebar ${mobile ? 'open' : ''}`}>
          <p className="side-label">LOJA</p>
          {nav.map(([id, label, Icon]) => (
            <button key={id} className={`side-link ${page === id ? 'on' : ''}`} type="button" onClick={() => changePage(id)}>
              <Icon size={18} />{label}
            </button>
          ))}
          <div className="side-bottom">
            <div className="admin-avatar">{user.nome.slice(0, 1).toUpperCase()}</div>
            <div><b>{user.nome}</b><small>Administrador</small></div>
            <button className="icon-btn" type="button" onClick={logout} aria-label="Sair da conta"><LogOut size={16} /></button>
          </div>
        </aside>
      )}

      <main className={admin ? 'main with-sidebar' : 'main'}>
        {page === 'catalog' && (
          <Catalog
            products={products}
            categories={availableCategories}
            featuredProducts={catalogProducts.filter((item) => Number(item.quantidade) > 0).slice(0, 3)}
            query={query}
            category={category}
            loading={catalogLoading}
            error={catalogError}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onAddToCart={addToCart}
            onDetails={setDetail}
          />
        )}

        {page === 'promotions' && (
          <Promotions products={catalogProducts} onAdd={addToCart} onDetails={setDetail} />
        )}

        {page === 'dashboard' && admin && (
          <>
            <div className="page-heading">
              <div><span className="eyebrow">PAINEL ADMINISTRATIVO</span><h1>Visão geral</h1><p>Resumo da sua livraria hoje.</p></div>
              <button className="button dark" type="button" onClick={() => startProduct()}><Plus size={17} />Novo produto</button>
            </div>
            <div className="stats-grid">
              <Stat label="Títulos cadastrados" value={stats.total || 0} icon={Package} />
              <Stat label="Unidades em estoque" value={stats.unidades || 0} icon={BookOpen} />
              <Stat label="Estoque baixo" value={stats.estoque_baixo || 0} icon={AlertCircle} />
              <Stat label="Sem estoque" value={stats.sem_estoque || 0} icon={ArrowLeftRight} />
            </div>
            <div className="panel">
              <div className="panel-head"><div><h2>Produtos recentes</h2><p>Últimos títulos cadastrados no catálogo</p></div><button className="text-button" type="button" onClick={() => changePage('products')}>Ver todos <ChevronRight size={16} /></button></div>
              <ProductTable products={recentProducts} onEdit={startProduct} onDelete={deleteProduct} />
            </div>
          </>
        )}

        {page === 'products' && admin && (
          <>
            <div className="page-heading"><div><span className="eyebrow">ACERVO</span><h1>Produtos</h1><p>Gerencie os livros da sua livraria.</p></div><button className="button dark" type="button" onClick={() => startProduct()}><Plus size={17} />Novo produto</button></div>
            <div className="panel"><ProductTable products={products} onEdit={startProduct} onDelete={deleteProduct} /></div>
          </>
        )}

        {page === 'categories' && admin && (
          <>
            <div className="page-heading"><div><span className="eyebrow">ORGANIZAÇÃO</span><h1>Categorias</h1><p>Organize seu catálogo por gênero.</p></div><button className="button dark" type="button" onClick={() => { setEditing(null); setCatForm({ nome: '', descricao: '' }); setModal('category'); }}><Plus size={17} />Nova categoria</button></div>
            <div className="category-grid">
              {categories.map((item) => (
                <div className="category-admin" key={item.id}>
                  <span className="category-icon"><Tags size={19} /></span>
                  <div className="category-content"><b>{item.nome}</b><p>{item.descricao || 'Categoria de livros'}</p></div>
                  <button className="icon-btn" type="button" aria-label={`Editar ${item.nome}`} onClick={() => { setEditing(item); setCatForm({ nome: item.nome, descricao: item.descricao }); setModal('category'); }}><Edit2 size={16} /></button>
                  <button className="icon-btn danger" type="button" aria-label={`Excluir ${item.nome}`} onClick={() => deleteCategory(item)}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </>
        )}

        {page === 'stock' && admin && (
          <>
            <div className="page-heading"><div><span className="eyebrow">OPERAÇÃO</span><h1>Estoque</h1><p>Acompanhe e movimente as unidades da loja.</p></div><button className="button dark" type="button" onClick={() => { setMoveForm({ produto_id: products[0]?.id || '', tipo: 'entrada', quantidade: 1 }); setModal('movement'); }}><Plus size={17} />Registrar movimento</button></div>
            <div className="panel">
              <div className="panel-head"><div><h2>Posição atual</h2><p>Alerta de estoque baixo em 5 unidades ou menos.</p></div></div>
              <div className="table-wrap"><table><thead><tr><th>Produto</th><th>Categoria</th><th>Disponibilidade</th><th>Unidades</th></tr></thead><tbody>
                {stock.map((item) => <tr key={item.id}><td><b>{item.nome}</b></td><td>{item.categoria_nome}</td><td><span className={`status ${item.quantidade === 0 ? 'out' : item.quantidade <= 5 ? 'low' : 'in'}`}>{item.quantidade === 0 ? 'Sem estoque' : item.quantidade <= 5 ? 'Estoque baixo' : 'Disponível'}</span></td><td><b>{item.quantidade}</b></td></tr>)}
              </tbody></table>{!stock.length && <p className="table-empty">Nenhum produto cadastrado.</p>}</div>
            </div>
            <div className="panel spaced">
              <div className="panel-head"><div><h2>Movimentações recentes</h2><p>Entradas e saídas registradas pela equipe.</p></div></div>
              <div className="table-wrap"><table><thead><tr><th>Produto</th><th>Movimento</th><th>Quantidade</th><th>Responsável</th><th>Data</th></tr></thead><tbody>
                {movements.map((item) => <tr key={item.id}><td><b>{item.produto_nome}</b></td><td>{item.tipo === 'entrada' ? 'Entrada' : 'Saída'}</td><td>{item.quantidade} un.</td><td>{item.usuario_nome}</td><td>{new Date(item.data_movimentacao).toLocaleDateString('pt-BR')}</td></tr>)}
              </tbody></table>{!movements.length && <p className="table-empty">Nenhuma movimentação registrada.</p>}</div>
            </div>
          </>
        )}
        {admin && page !== 'catalog' && <footer className="admin-foot">Livraria Paraíba <span>·</span> Gestão simples, histórias sem fim.</footer>}
      </main>

      {!admin && (
        <footer className="store-footer">
          <a href="https://www.instagram.com/livrariaparaibaa?jplx=dG1ueDNhcjBob2Ex" target="_blank" rel="noreferrer">
            <strong>Instagram:</strong> @livrariaparaibaa
          </a>
          <p><strong>Endereço:</strong> Mercado Público de Monteiro — R. Dr. João Minervino Almeida, Box 13, Monteiro - PB, 58500-000</p>
          <section className="store-hours" aria-label="Horários de funcionamento">
            <strong>Horários de funcionamento</strong>
            <p><b>Loja:</b> segunda a sexta, 8h–12h e 14h30–17h30; sábado, 7h–16h; domingo, fechado.</p>
            <p><b>Delivery:</b> segunda a sexta e domingo, 9h–17h; sábado, 7h–16h.</p>
          </section>
        </footer>
      )}

      {toast && <div className="toast" role="status" aria-live="polite"><CheckCircle2 size={18} />{toast}</div>}
      {cartOpen && <CartDrawer items={visibleCart} onClose={() => setCartOpen(false)} onChangeQuantity={changeCartQuantity} onRemove={removeFromCart} />}
      {detail && (
        <Modal title={detail.nome} close={() => setDetail(null)}>
          <div className="detail-view">
            <BookCover product={detail} alt={`Capa de ${detail.nome}`} />
            <p>{detail.descricao || 'Descrição não informada pela livraria.'}</p>
            <span>{detail.categoria_nome || 'Sem gênero'}</span>
            <strong>{currency.format(Number(detail.preco) || 0)}</strong>
            <small>{Number(detail.quantidade) > 0 ? `${detail.quantidade} ${Number(detail.quantidade) === 1 ? 'unidade disponível' : 'unidades disponíveis'}` : 'Indisponível no momento'}</small>
          </div>
        </Modal>
      )}
      {modal === 'auth' && (
        <Modal title={authMode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'} close={() => setModal('')}>
          <p className="modal-copy">{authMode === 'login' ? 'Entre para acompanhar sua experiência na livraria.' : 'Cadastre-se para explorar a Livraria Paraíba.'}</p>
          <form className="form" onSubmit={submitAuth}>
            {authMode === 'register' && <Field label="Nome completo"><input autoComplete="name" required value={authForm.nome} onChange={(event) => setAuthForm({ ...authForm, nome: event.target.value })} /></Field>}
            <Field label="Email"><input autoComplete="email" type="email" required value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} /></Field>
            <Field label="Senha"><input autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} type="password" minLength="8" required value={authForm.senha} onChange={(event) => setAuthForm({ ...authForm, senha: event.target.value })} /></Field>
            <button className="button dark full" disabled={busy}><LogIn size={16} />{busy ? 'Aguarde…' : authMode === 'login' ? 'Entrar' : 'Criar conta'}</button>
          </form>
          <p className="switch-auth">{authMode === 'login' ? 'Ainda não tem conta?' : 'Já tem conta?'} <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Criar conta' : 'Entrar'}</button></p>
        </Modal>
      )}
      {modal === 'product' && (
        <Modal title={editing ? 'Editar produto' : 'Novo produto'} close={() => setModal('')}>
          <form className="form" onSubmit={saveProduct}>
            <Field label="Título do livro"><input required maxLength="180" value={productForm.nome} onChange={(event) => setProductForm({ ...productForm, nome: event.target.value })} /></Field>
            <Field label="Descrição"><textarea rows="3" value={productForm.descricao} onChange={(event) => setProductForm({ ...productForm, descricao: event.target.value })} /></Field>
            <div className="form-row"><Field label="Preço (R$)"><input required type="number" min="0" step="0.01" value={productForm.preco} onChange={(event) => setProductForm({ ...productForm, preco: event.target.value })} /></Field><Field label="Estoque inicial"><input required type="number" min="0" step="1" value={productForm.quantidade} onChange={(event) => setProductForm({ ...productForm, quantidade: event.target.value })} /></Field></div>
            <Field label="Gênero"><select required value={productForm.categoria_id} onChange={(event) => setProductForm({ ...productForm, categoria_id: event.target.value })}><option value="">Selecione</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select></Field>
            <Field label="URL da imagem (opcional)"><input type="url" value={productForm.imagem} onChange={(event) => setProductForm({ ...productForm, imagem: event.target.value })} /></Field>
            <button className="button dark full" disabled={busy}><CheckCircle2 size={16} />{busy ? 'Salvando…' : 'Salvar produto'}</button>
          </form>
        </Modal>
      )}
      {modal === 'category' && (
        <Modal title={editing ? 'Editar gênero' : 'Novo gênero'} close={() => setModal('')}>
          <form className="form" onSubmit={saveCategory}>
            <Field label="Nome"><input required value={catForm.nome} onChange={(event) => setCatForm({ ...catForm, nome: event.target.value })} /></Field>
            <Field label="Descrição"><textarea rows="3" value={catForm.descricao} onChange={(event) => setCatForm({ ...catForm, descricao: event.target.value })} /></Field>
            <button className="button dark full">Salvar gênero</button>
          </form>
        </Modal>
      )}
      {modal === 'movement' && (
        <Modal title="Registrar movimentação" close={() => setModal('')}>
          <form className="form" onSubmit={moveStock}>
            <Field label="Produto"><select required value={moveForm.produto_id} onChange={(event) => setMoveForm({ ...moveForm, produto_id: event.target.value })}><option value="">Selecione</option>{products.map((item) => <option key={item.id} value={item.id}>{item.nome} · {item.quantidade} un.</option>)}</select></Field>
            <Field label="Tipo"><select value={moveForm.tipo} onChange={(event) => setMoveForm({ ...moveForm, tipo: event.target.value })}><option value="entrada">Entrada de unidades</option><option value="saida">Saída de unidades</option></select></Field>
            <Field label="Quantidade"><input type="number" required min="1" step="1" value={moveForm.quantidade} onChange={(event) => setMoveForm({ ...moveForm, quantidade: event.target.value })} /></Field>
            <button className="button dark full">Registrar movimento</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return <div className="stat-card"><span className="stat-icon"><Icon size={19} /></span><span>{label}</span><b>{value}</b></div>;
}

function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function Modal({ title, children, close }) {
  const titleId = `modal-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-head"><h2 id={titleId}>{title}</h2><button className="icon-btn" type="button" onClick={close} aria-label="Fechar janela"><X size={20} /></button></div>
        {children}
      </section>
    </div>
  );
}

function ProductTable({ products: items, onEdit, onDelete }) {
  return (
    <div className="table-wrap"><table><thead><tr><th>Livro</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Ações</th></tr></thead><tbody>
      {items.map((item) => <tr key={item.id}><td><div className="table-product"><BookCover product={item} alt={`Capa de ${item.nome}`} fallback={<span><BookOpen size={17} /></span>} /><b>{item.nome}</b></div></td><td>{item.categoria_nome || '—'}</td><td>{currency.format(Number(item.preco) || 0)}</td><td><span className={`status ${item.quantidade === 0 ? 'out' : item.quantidade <= 5 ? 'low' : 'in'}`}>{item.quantidade}</span></td><td className="row-actions"><button className="icon-btn" type="button" onClick={() => onEdit(item)} title="Editar" aria-label={`Editar ${item.nome}`}><Edit2 size={16} /></button><button className="icon-btn danger" type="button" onClick={() => onDelete(item)} title="Excluir" aria-label={`Excluir ${item.nome}`}><Trash2 size={16} /></button></td></tr>)}
    </tbody></table>{!items.length && <p className="table-empty">Nenhum produto cadastrado. Adicione seu primeiro livro.</p>}</div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
