import React from 'react';
import { format } from 'date-fns';
import { GlassContainer } from '../Layout/GlassContainer';
import { StatusBadge } from '../Common/StatusBadge';
import { Button } from '../Common/Button';
import { Order } from '../../api/userApi';

interface OrderDetailsPanelProps {
  order: Order;
  onReturn?: () => void;
  onClose?: () => void;
}

export const OrderDetailsPanel: React.FC<OrderDetailsPanelProps> = ({
  order,
  onReturn,
  onClose,
}) => {
  const purchaseDate = new Date(order.purchase_date);
  const daysSincePurchase = Math.floor(
    (Date.now() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const isEligibleForReturn = daysSincePurchase <= 30 && order.status === 'delivered';

  return (
    <GlassContainer className="p-6">
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">{order.product_name}</h2>
            <p className="text-white/60">Order ID: {order.order_id}</p>
          </div>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-white/60">Category</p>
            <p className="text-lg font-semibold">{order.product_category}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-white/60">Purchase Date</p>
            <p className="text-lg font-semibold">{format(purchaseDate, 'MMM dd, yyyy')}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-white/60">Status</p>
            <StatusBadge status={order.status} />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-white/60">Days Since Purchase</p>
            <p className="text-lg font-semibold">{daysSincePurchase} days</p>
          </div>
        </div>

        {isEligibleForReturn && onReturn && (
          <div className="pt-4 border-t border-white/20">
            <Button
              variant="primary"
              size="lg"
              onClick={onReturn}
              className="w-full"
            >
              Request Return
            </Button>
          </div>
        )}

        {!isEligibleForReturn && (
          <div className="pt-4 border-t border-white/20">
            <p className="text-white/60 text-center">
              {daysSincePurchase > 30
                ? 'Return window has expired (30 days)'
                : 'This order is not eligible for return'}
            </p>
          </div>
        )}
      </div>
    </GlassContainer>
  );
};

