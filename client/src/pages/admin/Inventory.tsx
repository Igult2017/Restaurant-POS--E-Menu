import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';

interface Ingredient {
  id: string;
  name: string;
  unit: string;
  current_stock: number | string;
  min_threshold: number | string;
  cost_per_unit: number | string;
}

interface InventoryForm {
  name: string;
  unit: string;
  current_stock: string;
  min_threshold: string;
  cost_per_unit: string;
}

export default function Inventory() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<InventoryForm>({
    name: '',
    unit: 'kg',
    current_stock: '',
    min_threshold: '',
    cost_per_unit: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadIngredients();
  }, []);

  const loadIngredients = async () => {
    try {
      const data = await api.getIngredients();
      setIngredients(data);
    } catch (err) {
      toast.error('Failed to load ingredients');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateIngredient(editingId, {
          name: form.name,
          unit: form.unit,
          current_stock: parseFloat(form.current_stock),
          min_threshold: parseFloat(form.min_threshold),
          cost_per_unit: parseFloat(form.cost_per_unit),
        });
        toast.success('Ingredient updated');
      } else {
        await api.createIngredient({
          name: form.name,
          unit: form.unit,
          current_stock: parseFloat(form.current_stock),
          min_threshold: parseFloat(form.min_threshold),
          cost_per_unit: parseFloat(form.cost_per_unit),
        });
        toast.success('Ingredient created');
      }
      setForm({ name: '', unit: 'kg', current_stock: '', min_threshold: '', cost_per_unit: '' });
      setEditingId(null);
      loadIngredients();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save ingredient');
    }
  };

  const handleEdit = (ing: Ingredient) => {
    setForm({
      name: ing.name,
      unit: ing.unit,
      current_stock: String(ing.current_stock),
      min_threshold: String(ing.min_threshold),
      cost_per_unit: String(ing.cost_per_unit),
    });
    setEditingId(ing.id);
  };

  const handleStockChange = async (id: string, operation: 'add' | 'subtract') => {
    const quantityStr = window.prompt('Enter quantity:');
    const quantity = quantityStr ? parseFloat(quantityStr) : NaN;
    if (isNaN(quantity)) return;
    try {
      await api.updateIngredientStock(id, quantity, operation);
      toast.success('Stock updated');
      loadIngredients();
    } catch (err) {
      toast.error('Failed to update stock');
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dala-600" /></div>;
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-8">Inventory Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-6">{editingId ? 'Edit Ingredient' : 'Add Ingredient'}</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Unit</label>
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Cost/Unit</label>
                <input
                  type="number"
                  value={form.cost_per_unit}
                  onChange={(e) => setForm({ ...form, cost_per_unit: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Current Stock</label>
                <input
                  type="number"
                  value={form.current_stock}
                  onChange={(e) => setForm({ ...form, current_stock: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Min Threshold</label>
                <input
                  type="number"
                  value={form.min_threshold}
                  onChange={(e) => setForm({ ...form, min_threshold: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600"
            >
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="w-full py-3 rounded-lg border border-stone-300 text-stone-600 font-medium mt-2 hover:bg-stone-100"
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white border border-stone-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-stone-900 mb-6">Ingredients</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="pb-3 text-sm font-medium text-stone-500">Name</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Unit</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Stock</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Min Threshold</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Cost/Unit</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Status</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map((ing: Ingredient) => {
                    const stock = Number(ing.current_stock);
                    const threshold = Number(ing.min_threshold);
                    const lowStock = stock <= threshold;
                    return (
                      <tr key={ing.id} className="border-b border-stone-100">
                        <td className="py-3 text-stone-900 font-medium">{ing.name}</td>
                        <td className="py-3 text-stone-600">{ing.unit}</td>
                        <td className="py-3 text-stone-600">{String(ing.current_stock ?? 0)}</td>
                        <td className="py-3 text-stone-600">{threshold}</td>
                        <td className="py-3 text-stone-600">KES {Number(ing.cost_per_unit).toFixed(2)}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${lowStock ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {lowStock ? 'LOW STOCK' : 'OK'}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(ing)}
                              className="text-stone-600 hover:text-dala-600"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleStockChange(ing.id, 'add')}
                              className="text-green-600 hover:text-green-800"
                            >
                              + Stock
                            </button>
                            <button
                              onClick={() => handleStockChange(ing.id, 'subtract')}
                              className="text-orange-600 hover:text-orange-800"
                            >
                              - Stock
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {ingredients.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-stone-500">No ingredients found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
