import React from 'react';
import { OrderCard } from './OrderCard';
import { EmptyState } from '../Common/EmptyState';
import { Loader } from '../Common/Loader';
import { Order } from '../../api/userApi';

interface OrderListProps {
  orders: Order[];
  isLoading?: boolean;
  onOrderSelect: (order: Order) => void;
  onReturn?: (order: Order) => void;
}

export const OrderList: React.FC<OrderListProps> = ({
  orders,
  isLoading,
  onOrderSelect,
  onReturn,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader text="Loading orders..." />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders found"
        description="There are no orders in this category."
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const purchaseDate = new Date(order.purchase_date);
        const daysSincePurchase = Math.floor(
          (Date.now() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const isEligibleForReturn = daysSincePurchase <= 30 && order.status === 'delivered';

        return (
          <OrderCard
            key={order.id}
            order={order}
            onSelect={onOrderSelect}
            onReturn={onReturn}
            isEligibleForReturn={isEligibleForReturn}
          />
        );
      })}
    </div>
  );
};

