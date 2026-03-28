import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartSummary() {
  const navigate = useNavigate();
  const { items } = useCart();

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <div className="d-flex align-items-center justify-content-end gap-3">
      <div className="text-end">
        <div className="fw-semibold">Cart</div>
        <div className="text-muted">
          {totalItems} item{totalItems === 1 ? '' : 's'} • ${totalPrice.toFixed(2)}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-outline-primary position-relative"
        onClick={() => navigate('/cart')}
      >
        View Cart
        {totalItems > 0 ? (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary">
            {totalItems}
          </span>
        ) : null}
      </button>
      <span className="badge bg-danger">{totalItems}</span>
    </div>
  );
}

