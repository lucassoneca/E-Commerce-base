import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div>
          <span className="wordmark">Nexus</span>
          <p>
            Loja fictícia feita para portfólio. As marcas e os produtos pertencem aos seus donos, e as fotos
            têm o crédito na página de cada produto.
          </p>
        </div>
        <ul>
          <li><Link to="/">Produtos</Link></li>
          <li><Link to="/tracking">Rastrear pedido</Link></li>
          <li><Link to="/my-orders">Meus pedidos</Link></li>
        </ul>
        <ul>
          <li>
            <a href="https://github.com/lucassoneca/E-Commerce-base" target="_blank" rel="noreferrer">
              Código no GitHub
            </a>
          </li>
          <li><Link to="/admin">Painel da loja</Link></li>
        </ul>
      </div>
    </footer>
  );
}
