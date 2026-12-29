import { useState, useEffect } from 'react';
import { api } from '@/services/api';

interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description?: string | null;
  price_kes: number | string;
  is_available: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
}

export default function AdminMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const [itemsData, categoriesData] = await Promise.all([
        api.getMenuItems(),
        api.getMenuCategories(),
      ]);
      setItems(itemsData || []);
      setCategories(categoriesData || []);
    } catch (err) {
      console.error('Failed to load menu:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Menu Management</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Menu Management</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-stone-900">Menu Items</h2>
          <button className="px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-dala-600">
            Add Item
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="pb-3 text-sm font-medium text-stone-500">Item</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Category</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Price</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Status</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item: MenuItem) => {
                const category = categories.find((c: MenuCategory) => c.id === item.category_id);
                return (
                  <tr key={item.id} className="border-b border-stone-100">
                    <td className="py-3 text-stone-900 font-medium">{item.name}</td>
                    <td className="py-3 text-stone-600">{category?.name || '—'}</td>
                    <td className="py-3 text-stone-600">KES {Number(item.price_kes).toLocaleString()}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${item.is_available ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-700'}`}>
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="py-3 text-stone-400">Edit · Archive</td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-500">No menu items found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
