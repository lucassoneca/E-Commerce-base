import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const mainSpec = Object.values(product.specs || {})[0];
  const soldOut = product.stock <= 0;

  return (
    <article className="product">
      <Link to={`/product/${product.slug || product.id}`}>
        <div className="product-photo">
          <img src={product.imageUrl} alt="" loading="lazy" />
        </div>
        <h2>{product.name}</h2>
        {mainSpec && <p className="fine">{String(mainSpec)}</p>}
      </Link>
      <div className="product-foot">
        <div>
          <p className="price">{formatPrice(product.price)}</p>
          <p className="fine">10x de {formatPrice(product.price / 10)}</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addToCart(product, 1)}
          disabled={soldOut}
          aria-label={soldOut ? `${product.name} esgotado` : `Adicionar ${product.name} ao carrinho`}
        >
          {soldOut ? 'Esgotado' : 'Adicionar'}
        </button>
      </div>
    </article>
  );
}
