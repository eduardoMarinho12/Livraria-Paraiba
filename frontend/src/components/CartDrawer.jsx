import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import BookCover from './BookCover.jsx';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export default function CartDrawer({ items, onClose, onChangeQuantity, onRemove }) {
  const total = items.reduce((sum, item) => sum + Number(item.preco) * item.cartQuantity, 0);
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER || '5583986199227').replace(/\D/g, '');
  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Bom dia' : greetingHour < 18 ? 'Boa tarde' : 'Boa noite';
  const orderMessage = `${greeting}, os livros que quero são:\n${items.map((item) => `• ${item.nome} — ${item.cartQuantity} x ${currency.format(Number(item.preco) || 0)} = ${currency.format((Number(item.preco) || 0) * item.cartQuantity)}`).join('\n')}\n\nTotal: ${currency.format(total)}`;
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(orderMessage)}`;

  return (
    <div className="cart-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header className="cart-drawer__header">
          <div>
            <span className="eyebrow">SUA SELEÇÃO</span>
            <h2 id="cart-title">Carrinho</h2>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Fechar carrinho">
            <X size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span><ShoppingBag size={25} /></span>
            <h3>Seu carrinho está vazio</h3>
            <p>Explore o catálogo e escolha sua próxima leitura.</p>
            <button className="button dark" type="button" onClick={onClose}>Ver produtos</button>
          </div>
        ) : (
          <>
            <ul className="cart-items">
              {items.map((item) => (
                <li className="cart-item" key={item.id}>
                  <div className="cart-item__image">
                    <BookCover product={item} alt={`Capa de ${item.nome}`} fallback={<BookPlaceholder />} />
                  </div>
                  <div className="cart-item__details">
                    <span>{item.categoria_nome || 'Livro'}</span>
                    <h3>{item.nome}</h3>
                    <strong>{currency.format(Number(item.preco) || 0)}</strong>
                    <div className="cart-item__controls">
                      <button type="button" aria-label={`Diminuir quantidade de ${item.nome}`} onClick={() => onChangeQuantity(item.id, item.cartQuantity - 1)}>
                        <Minus size={14} />
                      </button>
                      <span aria-live="polite">{item.cartQuantity}</span>
                      <button type="button" aria-label={`Aumentar quantidade de ${item.nome}`} onClick={() => onChangeQuantity(item.id, item.cartQuantity + 1)} disabled={item.cartQuantity >= Number(item.quantidade)}>
                        <Plus size={14} />
                      </button>
                      <button className="cart-item__remove" type="button" aria-label={`Remover ${item.nome} do carrinho`} onClick={() => onRemove(item.id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="cart-drawer__footer">
              <div><span>Subtotal</span><strong>{currency.format(total)}</strong></div>
              <p>O pedido e a entrega serão combinados com a livraria.</p>
              <a className="button whatsapp-order" href={whatsappUrl} target="_blank" rel="noreferrer">
                <MessageCircle size={17} /> Continuar pelo WhatsApp
              </a>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}

function BookPlaceholder() {
  return <span className="cart-item__placeholder"><ShoppingBag size={20} /></span>;
}
