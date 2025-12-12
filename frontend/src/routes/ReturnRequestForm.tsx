import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { Button } from '../components/Common/Button';
import { DamageTypeSelector, DamageType } from '../components/User/DamageTypeSelector';
import { ImageUpload } from '../components/User/ImageUpload';
import { VideoUpload } from '../components/User/VideoUpload';
import { userApi, Order } from '../api/userApi';
import { Loader } from '../components/Common/Loader';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Common/Toast';

export const ReturnRequestForm: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [description, setDescription] = useState('');
  const [damageType, setDamageType] = useState<DamageType | ''>('');
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    if (!orderId) return;
    setIsLoading(true);
    try {
      const data = await userApi.getOrder(orderId);
      setOrder(data);
    } catch (error) {
      console.error('Failed to load order:', error);
      addToast('Failed to load order details', 'error');
      navigate('/user/orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!order || !orderId) return;

    // Validation
    if (!description.trim() || description.length < 10) {
      addToast('Description must be at least 10 characters', 'error');
      return;
    }

    if (!damageType) {
      addToast('Please select a damage type', 'error');
      return;
    }

    // Require images for damage types that need visual evidence
    const requiresImages = ['PHYSICAL', 'COSMETIC', 'PACKAGING', 'MISSING_PARTS', 'WRONG_ITEM', 'SIZE_ISSUE', 'COLOR_ISSUE', 'QUALITY_ISSUE'].includes(damageType);
    if (requiresImages && images.length === 0) {
      addToast('Please upload at least one image for this damage type', 'error');
      return;
    }

    // Require video for functional damage
    if (damageType === 'FUNCTIONAL' && !video) {
      addToast('Please upload a video for functional damage', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      // Convert files to base64 for API
      const media_base64: Array<{ data: string; mime_type: string; filename?: string }> = [];

      // Add images for damage types that require visual evidence
      const requiresImages = ['PHYSICAL', 'COSMETIC', 'PACKAGING', 'MISSING_PARTS', 'WRONG_ITEM', 'SIZE_ISSUE', 'COLOR_ISSUE', 'QUALITY_ISSUE', 'OTHER'].includes(damageType);
      if (requiresImages && images.length > 0) {
        for (const image of images) {
          const base64 = await fileToBase64(image);
          media_base64.push({
            data: base64,
            mime_type: image.type,
            filename: image.name,
          });
        }
      }
      
      // Add video for functional damage
      if (damageType === 'FUNCTIONAL' && video) {
        const base64 = await fileToBase64(video);
        media_base64.push({
          data: base64,
          mime_type: video.type,
          filename: video.name,
        });
      }

      await userApi.createReturn({
        order_id: orderId,
        description: description.trim(),
        damage_type: damageType,
        category: order.product_category,
        media_base64,
      });

      addToast('Return request submitted successfully', 'success');
      navigate(`/user/returns/${orderId}`);
    } catch (error: any) {
      console.error('Failed to submit return:', error);
      addToast(error.response?.data?.detail || 'Failed to submit return request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <Loader text="Loading order details..." />
        </div>
      </MainLayout>
    );
  }

  if (!order) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-white/60">Order not found</p>
          <Button variant="primary" onClick={() => navigate('/user/orders')} className="mt-4">
            Back to Orders
          </Button>
        </div>
      </MainLayout>
    );
  }

  const purchaseDate = new Date(order.purchase_date);
  const showFunctional = order.product_category === 'Electronics';

  return (
    <MainLayout title="Request Return" subtitle={`Order: ${order.order_id}`}>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/user/orders?category=${order.product_category}`)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Order Summary */}
        <GlassContainer className="p-6">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-white/60">Order ID</p>
              <p className="font-semibold">{order.order_id}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Product Name</p>
              <p className="font-semibold">{order.product_name}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Category</p>
              <p className="font-semibold">{order.product_category}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Purchase Date</p>
              <p className="font-semibold">{format(purchaseDate, 'MMM dd, yyyy')}</p>
            </div>
          </div>
        </GlassContainer>

        {/* Description */}
        <GlassContainer className="p-6">
          <label className="block text-sm font-medium mb-3">
            Description of Defect *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the defect in detail (minimum 10 characters)..."
            rows={5}
            className="w-full px-4 py-3 glass rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            required
            minLength={10}
          />
          <p className="text-xs text-white/50 mt-1">
            {description.length}/10 characters (minimum 10 required)
          </p>
        </GlassContainer>

        {/* Damage Type */}
        <DamageTypeSelector
          value={damageType}
          onChange={setDamageType}
          category={order.product_category}
        />

        {/* Media Upload */}
        {damageType && damageType !== 'FUNCTIONAL' && (
          <ImageUpload
            images={images}
            onChange={setImages}
            maxImages={5}
            disabled={isSubmitting}
          />
        )}

        {damageType === 'FUNCTIONAL' && showFunctional && (
          <VideoUpload
            video={video}
            onChange={setVideo}
          />
        )}

        {/* Submit Button */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(`/user/orders?category=${order.product_category}`)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="flex-1"
            isLoading={isSubmitting}
            disabled={
              !description.trim() ||
              description.length < 10 ||
              !damageType ||
              (['PHYSICAL', 'COSMETIC', 'PACKAGING', 'MISSING_PARTS', 'WRONG_ITEM', 'SIZE_ISSUE', 'COLOR_ISSUE', 'QUALITY_ISSUE'].includes(damageType) && images.length === 0) ||
              (damageType === 'FUNCTIONAL' && !video)
            }
          >
            Submit Return Request
          </Button>
        </div>
      </form>
    </MainLayout>
  );
};

