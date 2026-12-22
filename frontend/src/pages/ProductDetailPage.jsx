import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import SpecsTable from '../components/SpecsTable';
import { getPhotoCredit } from '../data/photoCredits';
import { formatPrice } from '../utils/format';

export default function ProductDetailPage() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen, freeShippingThreshold } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    setStatus('loading');
    setQuantity(1);
    productService
      .getProduct(identifier)
      .then((res) => {
        if (!active) return;
        const found = res.data?.product;
        setProduct(found);
        setSelectedImage(found?.imageUrl || '');
        setStatus(found ? 'ready' : 'error');
      })
      .catch(() => active && setStatus('error'));
    return () => {
      active = false;
    };
  }, [identifier]);

  if (status === 'loading') {
    return <p className="container message">Carregando produto.</p>;
  }

  if (status === 'error') {
    return (
      <div className="container message">
        <h1 className="page-title">Produto não encontrado</h1>
        <p>Ele pode ter saído do catálogo.</p>
        <Link to="/" className="btn btn-secondary">Ver todos os produtos</Link>
      </div>
    );
  }

  const images = [...new Set([product.imageUrl, ...(Array.isArray(product.gallery) ? product.gallery : [])])].filter(Boolean);
  const credit = getPhotoCredit(selectedImage);
  const soldOut = product.stock <= 0;
  const onSale = product.compareAtPrice > product.price;
  const freeShipping = product.price * quantity >= freeShippingThreshold;

  const handleBuy = () => {
    addToCart(product, quantity);
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Você está em">
        <Link to="/" className="link">Produtos</Link>
        {product.category && (
          <Link to={`/?category=${product.category.slug}`} className="link">{product.category.name}</Link>
        )}
      </nav>

      <div className="detail">
        <figure>
          <div className="detail-photo">
            <img src={selectedImage} alt={product.name} />
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  aria-pressed={selectedImage === image}
                  aria-label={`Foto ${index + 1} de ${images.length}`}
                  onClick={() => setSelectedImage(image)}
                >
                  <img src={image} alt="" onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }} />
                </button>
              ))}
            </div>
          )}
          {credit && (
            <figcaption className="fine">
              Foto de {credit.author},{' '}
              <a href={credit.source} target="_blank" rel="noreferrer" className="link">{credit.license}</a>
            </figcaption>
          )}
        </figure>

        <div>
          <h1 className="page-title">{product.name}</h1>
          <p className="lead">{product.description}</p>

          <div className="buy">
            {onSale && <p className="price-old">De <s>{formatPrice(product.compareAtPrice)}</s> por</p>}
            <p className="price-lg">{formatPrice(product.price)}</p>
            <p className="fine">ou 10x de {formatPrice(product.price / 10)} sem juros</p>

            <div className="buy-actions">
              <div className="qty" role="group" aria-label="Quantidade">
                <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="Diminuir quantidade">
                  <Minus size={16} />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= product.stock} aria-label="Aumentar quantidade">
                  <Plus size={16} />
                </button>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={handleBuy} disabled={soldOut}>
                {soldOut ? 'Esgotado' : 'Comprar'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => addToCart(product, quantity)} disabled={soldOut}>
                Adicionar ao carrinho
              </button>
            </div>

            {!soldOut && (
              <p className="fine">
                {product.stock} em estoque. {freeShipping ? 'Frete grátis.' : `Frete grátis a partir de ${formatPrice(freeShippingThreshold)}.`}
              </p>
            )}
          </div>

          {Object.keys(product.specs || {}).length > 0 && (
            <section className="detail-specs">
              <h2>Especificações</h2>
              <SpecsTable specs={product.specs} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
