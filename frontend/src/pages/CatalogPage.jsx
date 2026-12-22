import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import SpecsTable from '../components/SpecsTable';
import { formatPrice } from '../utils/format';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');

  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    let active = true;
    setStatus('loading');
    Promise.all([
      productService.getCategories(),
      productService.getProducts({
        category: category !== 'all' ? category : undefined,
        search: search || undefined,
        sort,
        limit: 40,
      }),
    ])
      .then(([categoriesRes, productsRes]) => {
        if (!active) return;
        setCategories(categoriesRes.data?.categories || []);
        setProducts(productsRes.data?.products || []);
        setStatus('ready');
      })
      .catch((err) => {
        console.error('Erro ao carregar catálogo:', err);
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [category, search, sort]);

  const updateParam = (key, value, defaultValue) => {
    const params = new URLSearchParams(searchParams);
    if (value === defaultValue) params.delete(key);
    else params.set(key, value);
    setSearchParams(params);
  };

  const isFrontPage = category === 'all' && !search && sort === 'newest';
  const opener = isFrontPage && status === 'ready' ? products.find((p) => p.featured) : null;
  const listed = opener ? products.filter((p) => p.id !== opener.id) : products;
  const visibleCategories = categories.filter((cat) => cat._count?.products > 0);

  return (
    <>
      {opener && <Opener product={opener} />}

      <div className="container page">
        {search ? (
          <h1 className="page-title" style={{ marginBottom: 24 }}>Resultados para “{search}”</h1>
        ) : (
          !opener && !(isFrontPage && status === 'loading') && <h1 className="page-title" style={{ marginBottom: 24 }}>Produtos</h1>
        )}

        <div className="catalog-bar">
          <div className="categories" role="group" aria-label="Categorias">
            <button type="button" aria-pressed={category === 'all'} onClick={() => updateParam('category', 'all', 'all')}>
              Tudo
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={category === cat.slug}
                onClick={() => updateParam('category', cat.slug, 'all')}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <label className="sort">
            Ordenar
            <select value={sort} onChange={(e) => updateParam('sort', e.target.value, 'newest')}>
              <option value="newest">mais recentes</option>
              <option value="price-asc">menor preço</option>
              <option value="price-desc">maior preço</option>
            </select>
          </label>
        </div>

        {status === 'loading' && (
          <p className="message">Carregando produtos. O primeiro acesso do dia pode levar até um minuto.</p>
        )}

        {status === 'error' && (
          <div className="message">
            <h2>Não foi possível carregar os produtos</h2>
            <p>O servidor não respondeu. Aguarde um minuto e tente de novo.</p>
            <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
              Tentar de novo
            </button>
          </div>
        )}

        {status === 'ready' && products.length === 0 && (
          <div className="message">
            <h2>Nenhum produto encontrado</h2>
            <p>Tente outro termo ou veja a lista completa.</p>
            <Link to="/" className="btn btn-secondary">Ver todos os produtos</Link>
          </div>
        )}

        {status === 'ready' && listed.length > 0 && (
          <div className={`product-grid ${opener && listed.length % 3 === 2 ? 'lead-two' : ''}`}>
            {listed.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function Opener({ product }) {
  const { addToCart, setIsCartOpen } = useCart();
  const navigate = useNavigate();
  const url = `/product/${product.slug || product.id}`;

  const handleBuy = () => {
    addToCart(product, 1);
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <section className="opener">
      <Link to={url} className="opener-photo" aria-label={`Ver ${product.name}`}>
        <img src={product.imageUrl} alt="" />
      </Link>
      <div className="opener-body">
        <h1><Link to={url}>{product.name}</Link></h1>
        <p>{product.description}</p>
        <SpecsTable specs={product.specs} limit={3} />
        <div className="opener-buy">
          <div>
            <p className="price-lg">{formatPrice(product.price)}</p>
            <p className="fine">10x de {formatPrice(product.price / 10)}</p>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={handleBuy} disabled={product.stock <= 0}>
            Comprar
          </button>
        </div>
      </div>
    </section>
  );
}
