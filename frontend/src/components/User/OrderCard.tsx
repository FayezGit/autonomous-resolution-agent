import React from 'react';
import { format } from 'date-fns';
import { GlassContainer } from '../Layout/GlassContainer';
import { StatusBadge } from '../Common/StatusBadge';
import { Button } from '../Common/Button';
import { Package } from 'lucide-react';
import { Order } from '../../api/userApi';

interface OrderCardProps {
  order: Order;
  onSelect: (order: Order) => void;
  onReturn?: (order: Order) => void;
  isEligibleForReturn?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onSelect,
  onReturn,
  isEligibleForReturn = true,
}) => {
  const purchaseDate = new Date(order.purchase_date);
  const daysSincePurchase = Math.floor(
    (Date.now() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <GlassContainer hover className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-red-600/20 to-red-700/20 rounded-lg border border-red-500/30">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">{order.product_name}</h3>
              <p className="text-sm text-white/60">Order ID: {order.order_id}</p>
            </div>
          </div>
          <div className="mt-3 space-y-1 text-sm text-white/70">
            <p>Category: <span className="text-white">{order.product_category}</span></p>
            <p>Purchased: <span className="text-white">{format(purchaseDate, 'MMM dd, yyyy')}</span></p>
            <p>Status: <StatusBadge status={order.status} size="sm" /></p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onSelect(order)}
          >
            View Details
          </Button>
          {onReturn && isEligibleForReturn && daysSincePurchase <= 30 && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onReturn(order)}
            >
              Return
            </Button>
          )}
          {!isEligibleForReturn && daysSincePurchase > 30 && (
            <p className="text-xs text-white/50 text-center">Return window expired</p>
          )}
        </div>
      </div>
    </GlassContainer>
  );
};

