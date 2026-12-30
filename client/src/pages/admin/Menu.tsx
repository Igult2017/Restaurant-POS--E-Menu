import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';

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
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price_kes: '',
    description: '',
    is_available: true,
  });
  const [showAddForm, setShowAddForm] = useState(false);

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

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        name: formData.name,
        category_id: formData.category_id,
        price_kes: Number(formData.price_kes),
        description: formData.description,
        is_available: true,
      };
      await api.createMenuItem(data);
      setShowAddForm(false);
      setFormData({ name: '', category_id: '', price_kes: '', description: '', is_available: true });
      loadMenu();
      toast.success('Menu item created successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create item');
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
          <button className="px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-dala-600" onClick={() => setShowAddForm(true)}>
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
              {items.map((item) => {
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
      {showAddForm && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 mt-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">Add Menu Item</h2>
          <form onSubmit={handleCreateItem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Item Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                placeholder="e.g. Grilled Tilapia"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Category</label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Price (KES)</label>
                <input
                  type="number"
                  value={formData.price_kes}
                  onChange={(e) => setFormData({ ...formData, price_kes: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                  placeholder="e.g. 1450"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="e.g. Lake Victoria tilapia, charred lemon, kachumbari."
                  className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600">
                Create Item
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="mt-3 text-sm text-stone-600 hover:text-stone-900">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}