import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { OrderList } from '../components/User/OrderList';
import { OrderDetailsPanel } from '../components/User/OrderDetailsPanel';
import { Tabs } from '../components/Common/Tabs';
import { userApi, Order } from '../api/userApi';
import { Loader } from '../components/Common/Loader';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/Common/Button';

const CATEGORIES = ['Crockery', 'Clothing', 'Electronics', 'Fashion', 'Footwear'];

export const UserOrders: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'Crockery';

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(categoryParam);

  useEffect(() => {
    loadOrders(activeCategory);
  }, [activeCategory]);

  const loadOrders = async (category: string) => {
    setIsLoading(true);
    try {
      const data = await userApi.getOrders(category);
      setOrders(data);
      setSelectedOrder(null);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    navigate(`/user/orders?category=${category}`, { replace: true });
  };

  const handleOrderSelect = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleReturn = (order: Order) => {
    navigate(`/user/orders/${order.order_id}/return`);
  };

  const tabs = CATEGORIES.map((cat) => ({ id: cat, label: cat }));

  return (
    <MainLayout title="My Orders" subtitle={`Viewing orders in ${activeCategory}`}>
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/user')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Categories
        </Button>
        <Tabs
          tabs={tabs}
          activeTab={activeCategory}
          onTabChange={handleCategoryChange}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <OrderList
            orders={orders}
            isLoading={isLoading}
            onOrderSelect={handleOrderSelect}
            onReturn={handleReturn}
          />
        </div>
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <OrderDetailsPanel
              order={selectedOrder}
              onReturn={() => handleReturn(selectedOrder)}
              onClose={() => setSelectedOrder(null)}
            />
          ) : (
            <div className="glass p-6 text-center text-white/50">
              Select an order to view details
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

