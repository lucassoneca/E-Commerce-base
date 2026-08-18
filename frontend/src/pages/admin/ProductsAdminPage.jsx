import React, { useState, useEffect } from 'react';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Check,
  Star,
  Package,
  AlertTriangle,
} from 'lucide-react';

export default function ProductsAdminPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Estados de Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    compareAtPrice: '',
    stock: '10',
    imageUrl: '',
    categoryId: '',
    featured: false,
    tags: '',
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getProducts({ limit: 100 }),
        productService.getCategories(),
      ]);
      setProducts(prodRes.data?.products || []);
      setCategories(catRes.data?.categories || []);
    } catch (err) {
      error('Erro ao carregar lista de produtos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      compareAtPrice: '',
      stock: '10',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      categoryId: categories[0]?.id || '',
      featured: false,
      tags: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      compareAtPrice: product.compareAtPrice ? product.compareAtPrice.toString() : '',
      stock: product.stock.toString(),
      imageUrl: product.imageUrl,
      categoryId: product.categoryId || '',
      featured: product.featured,
      tags: product.tags || '',
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
        stock: parseInt(formData.stock, 10),
        imageUrl: formData.imageUrl,
        categoryId: formData.categoryId || null,
        featured: formData.featured,
        tags: formData.tags || null,
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        success('Produto atualizado com sucesso!');
      } else {
        await productService.createProduct(payload);
        success('Novo produto adicionado ao catálogo com sucesso!');
      }

      setIsModalOpen(false);
      loadProducts();
    } catch (err) {
      error(err.message || 'Erro ao salvar produto.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await productService.deleteProduct(productToDelete.id);
      success('Produto excluído com sucesso.');
      setIsDeleteModalOpen(false);
      loadProducts();
    } catch (err) {
      error(err.message || 'Falha ao excluir produto.');
    }
  };

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>
      {/* Topo da Página */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Gerenciamento de Produtos</h1>
          <p style={styles.subtitle}>
            Adicione novos itens, edite preços, ajuste estoques e controle o catálogo visível na loja.
          </p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Adicionar Produto</span>
        </button>
      </div>

      {/* Barra de Filtro de Busca */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Filtrar por nome ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <span style={styles.productCount}>
          Total: <strong>{filteredProducts.length}</strong> produtos
        </span>
      </div>

      {/* Tabela de Produtos */}
      <div className="glass-card" style={styles.tableCard}>
        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Destaque</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    Carregando catálogo...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={styles.productCell}>
                        <img src={product.imageUrl} alt="" style={styles.productThumb} />
                        <div>
                          <strong style={styles.productName}>{product.name}</strong>
                          <span style={styles.productSlug}>{product.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-primary">
                        {product.category?.name || 'Sem Categoria'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {formatPrice(product.price)}
                    </td>
                    <td>
                      {product.stock <= 0 ? (
                        <span className="badge badge-danger">Esgotado</span>
                      ) : product.stock <= 5 ? (
                        <span className="badge badge-warning">{product.stock} un. (Baixo)</span>
                      ) : (
                        <span className="badge badge-success">{product.stock} un.</span>
                      )}
                    </td>
                    <td>
                      {product.featured ? (
                        <span style={{ color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 700 }}>
                          <Star size={14} fill="#818cf8" /> Sim
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Não</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={styles.actionButtons}>
                        <button
                          onClick={() => handleOpenEditModal(product)}
                          className="btn btn-secondary btn-sm"
                          title="Editar Produto"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setProductToDelete(product);
                            setIsDeleteModalOpen(true);
                          }}
                          className="btn btn-danger btn-sm"
                          title="Excluir Produto"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Criação / Edição de Produto */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Editar Produto do Catálogo' : 'Cadastrar Novo Produto'}
      >
        <form onSubmit={handleFormSubmit} style={styles.modalForm}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-name">Nome do Produto *</label>
            <input
              id="prod-name"
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={styles.modalGrid2}>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-cat">Categoria *</label>
              <select
                id="prod-cat"
                className="form-select"
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                required
              >
                <option value="">Selecione uma categoria...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-stock">Estoque Disponível *</label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                className="form-input"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={styles.modalGrid2}>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-price">Preço de Venda (R$) *</label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="0.01"
                className="form-input"
                placeholder="Ex: 8999.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-compare">Preço "De" (R$ Opcional)</label>
              <input
                id="prod-compare"
                type="number"
                step="0.01"
                className="form-input"
                placeholder="Ex: 9999.00"
                value={formData.compareAtPrice}
                onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-img">URL da Imagem Principal *</label>
            <input
              id="prod-img"
              type="url"
              className="form-input"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-desc">Descrição Completa *</label>
            <textarea
              id="prod-desc"
              rows={4}
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-tags">Tags (separadas por vírgula)</label>
            <input
              id="prod-tags"
              type="text"
              className="form-input"
              placeholder="apple, celular, smartphone, lancamento"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', margin: '0.5rem 0 1rem' }}>
            <input
              id="prod-feat"
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="prod-feat" style={{ fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
              Destacar este produto na vitrine principal
            </label>
          </div>

          <div style={styles.modalActions}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Salvando...' : editingProduct ? 'Atualizar Produto' : 'Cadastrar Produto'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Exclusão de Produto"
        maxWidth="480px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
          <AlertTriangle size={48} color="#f43f5e" style={{ margin: '0 auto' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Tem certeza de que deseja excluir permanentemente o produto{' '}
            <strong style={{ color: 'var(--text-primary)' }}>"{productToDelete?.name}"</strong>?
            Esta ação não pode ser desfeita.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={() => setIsDeleteModalOpen(false)} className="btn btn-secondary">
              Cancelar
            </button>
            <button onClick={handleConfirmDelete} className="btn btn-danger">
              Sim, Excluir Produto
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontSize: '1.8rem',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginTop: '0.2rem',
  },
  filterBar: {
    padding: '1rem 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    maxWidth: '400px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '0.6rem 1rem 0.6rem 2.6rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
  },
  productCount: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  tableCard: {
    overflow: 'hidden',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  productCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  productThumb: {
    width: '44px',
    height: '44px',
    borderRadius: '8px',
    objectFit: 'cover',
    background: 'var(--bg-secondary)',
  },
  productName: {
    fontSize: '0.9rem',
    display: 'block',
    lineHeight: 1.3,
  },
  productSlug: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    display: 'block',
  },
  actionButtons: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
  },
  modalGrid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border-subtle)',
  },
};
