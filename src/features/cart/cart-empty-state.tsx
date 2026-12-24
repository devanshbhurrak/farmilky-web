import { useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { EmptyState } from '@/components/feedback/empty-state';

export function CartEmptyState() {
  const navigate = useNavigate();
  return (
    <EmptyState
      icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
      title="Your cart is empty"
      description="Explore fresh milk and dairy products and add items to get started."
      actionLabel="Browse Products"
      onAction={() => navigate('/products')}
    />
  );
}
