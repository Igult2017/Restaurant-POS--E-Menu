import { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '@/services/api';
import { ShoppingCart, Plus, Minus, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'react-hot-toast';

interface MenuCategory {
  id: string;
  name: string;
}

interface MenuModifier {
  id: string;
  menu_item_id: string;
  group_name: string;
  option_name: string;
  price_delta_kes: string | number;
}

interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description?: string | null;
  price_kes: number | string;
  image_url?: string | null;
  is_available: boolean;
  modifiers?: MenuModifier[];
}

export default function Menu() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const cartAddItem = useCartStore((s) => s.addItem);

  const [configuring, setConfiguring] = useState<MenuItem | null>(null);
  const [modifierSelections, setModifierSelections] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const itemQtyInputs = useRef<Record<string, HTMLInputElement | null>>({});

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

  const filteredItems = items.filter((item) => {
    const matchCat = !selectedCategory || item.category_id === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.description ?? '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleAddToCart = (item: MenuItem) => {
    const itemModifiers = item.modifiers ?? [];
    if (itemModifiers.length > 0) {
      setConfiguring(item);
      setModifierSelections({});
      setQuantity(1);
      return;
    }
    cartAddItem({
      id: item.id,
      name: item.name,
      price: Number(item.price_kes),
      quantity: 1,
      image: item.image_url,
    });
    toast.success(`${item.name} added to cart`);
  };

  const modifierGroups = (() => {
    const groups: Record<string, MenuModifier[]> = {};
    for (const m of (configuring?.modifiers ?? [])) {
      if (!groups[m.group_name]) groups[m.group_name] = [];
      groups[m.group_name].push(m);
    }
    return groups;
  })();

  const modifiersPrice = () => {
    let delta = 0;
    for (const modId of Object.values(modifierSelections)) {
      const mod = (configuring?.modifiers ?? []).find((m) => m.id === modId);
      if (mod) delta += Number(mod.price_delta_kes);
    }
    return delta;
  };

  const confirmConfiguredItem = () => {
    if (!configuring) return;
    const basePrice = Number(configuring.price_kes);
    cartAddItem({
      id: configuring.id,
      name: configuring.name,
      price: basePrice + modifiersPrice(),
      quantity,
      image: configuring.image_url,
      modifiers: modifierSelections,
    });
    toast.success(`${configuring.name} added to cart`);
    setConfiguring(null);
    setModifierSelections({});
    setQuantity(1);
  };

  const closeConfigure = () => {
    setConfiguring(null);
    setModifierSelections({});
    setQuantity(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-stone-900 tracking-tight">Menu</h1>
          <p className="mt-2 text-stone-600 text-sm">
            Changes with the season. Ask us what's on the fire tonight.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none w-64"
          />
          <NavLink
            to="/cart"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600"
          >
            <ShoppingCart size={18} />
            {user && <span>Order</span>}
          </NavLink>
        </div>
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

      <div className="mb-6 text-sm text-stone-500">
        {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} available
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dala-600" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-stone-500">No items match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item: MenuItem) => (
            <article key={item.id} className="group flex flex-col h-full border border-stone-200 rounded-xl p-4 hover:border-dala-300 transition-colors">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-200 mb-4 flex-shrink-0">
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
                {!item.is_available ? (
                  <span className="text-xs text-stone-500 mb-3 block">Unavailable</span>
                ) : (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-dala-600 font-medium text-lg">
                        KES {Number(item.price_kes).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        defaultValue={1}
                        ref={el => (itemQtyInputs.current[item.id] = el)}
                        className="w-12 px-2 py-1.5 rounded-lg border border-stone-300 text-center text-stone-900"
                      />
                      <button
                        onClick={() => {
                          const el = itemQtyInputs.current[item.id];
                          const qty = Math.max(1, Number(el?.value ?? 1));
                          cartAddItem({
                            id: item.id,
                            name: item.name,
                            price: Number(item.price_kes),
                            quantity: qty,
                            image: item.image_url,
                          });
                          toast.success(`${item.name} x${qty} added to cart`);
                        }}
                        className="w-full py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium text-sm hover:bg-stone-50 transition-colors"
                      >
                        Add to cart
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {configuring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-sm" onClick={closeConfigure} />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-900">Customize {configuring.name}</h2>
              <button onClick={closeConfigure} className="text-stone-400 hover:text-stone-900">
                <X size={20} />
              </button>
            </div>
            <p className="text-stone-600 text-sm mb-6">
              KES {Number(configuring.price_kes).toLocaleString()} base
            </p>
            <div className="space-y-5 mb-8">
              {Object.entries(modifierGroups).map(([groupName, mods]) => (
                <div key={groupName} className="space-y-2">
                  <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    {groupName}
                  </label>
                  {mods.map((mod) => (
                    <label
                      key={mod.id}
                      className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors ${
                        modifierSelections[groupName] === mod.id
                          ? 'bg-dala-50 border-dala-600'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={groupName}
                        value={mod.id}
                        checked={modifierSelections[groupName] === mod.id}
                        onChange={() =>
                          setModifierSelections({ ...modifierSelections, [groupName]: mod.id })
                        }
                        className="form-radio text-dala-600"
                      />
                      <span className="text-stone-700 text-sm">{mod.option_name}</span>
                      {Number(mod.price_delta_kes) > 0 && (
                        <span className="ml-auto text-xs text-stone-500">
                          +KES {Number(mod.price_delta_kes).toLocaleString()}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-lg border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-100"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center font-medium text-stone-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-lg border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-100"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="text-stone-900 font-bold">
                KES {(Number(configuring.price_kes) + modifiersPrice()) * quantity}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={closeConfigure}
                className="flex-1 py-3 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmConfiguredItem}
                className="flex-1 py-3 rounded-lg bg-stone-900 text-white font-medium hover:bg-dala-600"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
