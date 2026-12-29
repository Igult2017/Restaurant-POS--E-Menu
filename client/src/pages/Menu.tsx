import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '@/services/api';
import { ShoppingCart } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'react-hot-toast';

interface MenuCategory {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description?: string | null;
  price_kes: number | string;
  image_url?: string | null;
  is_available: boolean;
}

export default function Menu() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { addItem } = useCartStore();

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const [cats, its] = await Promise.all([
        api.getMenuCategories(),
        api.getMenuItems(undefined, true),
      ]);
      setCategories(cats);
      setItems(its);
    } catch (err) {
      console.error('Failed to load menu:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item: MenuItem) => {
    addItem({
      id: item.id,
      name: item.name,
      price: Number(item.price_kes),
      quantity: 1,
      image: item.image_url,
    });
    toast.success(`${item.name} added to cart`);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-stone-900 tracking-tight">Menu</h1>
          <p className="mt-2 text-stone-600 text-sm">
            Changes with the season. Ask us what’s on the fire tonight.
          </p>
        </div>
        <NavLink
          to="/cart"
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600"
        >
          <ShoppingCart size={18} />
          {user && <span>Order</span>}
        </NavLink>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 mb-8 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory('')}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
            !selectedCategory
              ? 'bg-dala-600 text-white'
              : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
          }`}
        >
          All
        </button>
        {categories.map((cat: MenuCategory) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat.id
                ? 'bg-dala-600 text-white'
                : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dala-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items
            .filter((item) => !selectedCategory || item.category_id === selectedCategory)
            .map((item: MenuItem) => (
              <article key={item.id} className="group flex flex-col h-full">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 mb-4 flex-shrink-0">
                  <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
                  <img
                    className="img-cover"
                    src={item.image_url ?? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop'}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                  />
                  {!item.is_available && (
                    <div className="absolute inset-0 bg-stone-900/60 flex items-center justify-center">
                      <span className="text-white font-bold text-sm uppercase tracking-wider">
                        Sold Out
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-grow flex flex-col">
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-1 group-hover:text-dala-600 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-stone-600 text-sm mb-3 flex-grow">
                    {item.description || 'No description available'}
                  </p>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <span className="text-dala-600 font-medium text-lg">KES {Number(item.price_kes).toLocaleString()}</span>
                    {!item.is_available ? (
                      <span className="text-xs text-stone-500">Unavailable</span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleAddToCart(item);
                        }}
                        className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
                        aria-label="Add to cart"
                      >
                        <ShoppingCart size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
        </div>
      )}
    </div>
  );
}
