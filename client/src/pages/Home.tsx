import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '@/services/api';
import { ShoppingCart } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'react-hot-toast';

const stories = [
  { id: 1, category: 'Fire', title: 'Nyama choma, done slow', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop', excerpt: 'Slow-roasted goat over open wood fire, served with ugali and kachumbari.' },
  { id: 2, category: 'Catch', title: 'Lake Victoria tilapia', image: 'https://images.unsplash.com/photo-1565299624946-b28f43a0ae38?q=80&w=1000&auto=format&fit=crop', excerpt: 'Fresh tilapia grilled with charred lemon and coconut rice.' },
  { id: 3, category: 'Staple', title: 'Ugali, reimagined', image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1000&auto=format&fit=crop', excerpt: 'Traditional maize meal porridge with sautéed collard greens.' },
];

export default function Home() {
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  const loadMenu = async () => {
    try {
      const data = await api.getMenuItems();
      setMenuItems(data || []);
    } catch (err) {
      console.error('Failed to load menu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  return (
    <div className="relative">
      <section id="home" className="relative overflow-hidden" style={{ minHeight: '70vh', minWidth: '500px' }}>
        <div className="absolute inset-0 bg-amber-200 blur-[20px] opacity-45" />
        <img className="absolute inset-0 w-full h-full object-cover object-center" src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2070&auto=format&fit=crop" alt="Nyama choma over open fire" loading="eager" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-50/95 via-stone-50/60 to-transparent z-10" />
        <div className="relative z-20 flex flex-col items-start justify-end px-6 md:px-10 pb-12 md:pb-20 h-full max-w-6xl mx-auto">
          <span className="inline-block mb-4 px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase">Nairobi • Karen</span>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-stone-900 leading-tight mb-6 max-w-[60ch]">Modern Kenyan kitchen.<br />Open fire. Slow service.</h1>
          <p className="text-stone-600 text-lg md:text-xl max-w-[45ch] mb-8 leading-relaxed">Seasonal produce from Kenyan farms, cooked over wood and charcoal, served without rush.</p>
          <NavLink to="/menu" className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-white text-stone-900 font-medium text-base transition-all duration-300 hover:bg-dala-600 hover:text-white shadow-sm hover:shadow-md">View the menu</NavLink>
        </div>
      </section>

      <section id="stories" className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 md:mb-20 gap-6">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight">From the kitchen</h2>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed max-w-md">Stories behind the plates — the farmers, the fire, and the seasons.</p>
            </div>
            <a href="#stories" className="inline-block px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase">See all</a>
          </div>
          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.map((story) => (
                <div key={story.id} className={`group relative h-full aspect-[298/409] overflow-hidden rounded-none bg-stone-200`}>
                  <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
                  <img className="img-cover" src={story.image} alt={story.title} loading="lazy" decoding="async" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent z-10" />
                  <div className="absolute bottom-0 left-0 p-6 md:p-8 z-20 w-full">
                    <span className="px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase block mb-3">{story.category}</span>
                    <h3 className="font-display text-2xl font-bold text-white leading-tight mb-2">{story.title}</h3>
                    <a href="#" className="text-sm text-stone-300 underline-anim">Read more →</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="menu" className="py-24 md:py-32 bg-stone-50">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 md:mb-20 gap-6">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight">The menu</h2>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed max-w-md">Changes with the season. Ask us what's on the fire tonight.</p>
            </div>
            <NavLink to="/menu" className="inline-block px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase">Full menu</NavLink>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dala-600" />
              </div>
            ) : (
              menuItems.map((item) => (
                <article key={item.id} className="group flex flex-col h-full">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 mb-4 flex-shrink-0">
                    <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
                    <img className="img-cover" src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop'} alt={item.name} loading="lazy" decoding="async" />
                    {!item.is_available && (
                      <div className="absolute inset-0 bg-stone-900/60 flex items-center justify-center">
                        <span className="text-white font-bold text-sm uppercase tracking-wider">Sold Out</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-grow flex flex-col">
                    <h3 className="font-display text-xl font-bold text-stone-900 mb-1 group-hover:text-dala-600 transition-colors">{item.name}</h3>
                    <p className="text-stone-600 text-sm mb-3 flex-grow">{item.description || 'No description available'}</p>
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <span className="text-dala-600 font-medium text-lg">KES {Number(item.price_kes).toLocaleString()}</span>
                      <button onClick={(e) => { e.preventDefault(); toast.success('Added to cart'); }} className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors" aria-label="Add to cart">
                        <span className="text-sm">+</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
      <section id="about" className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone-200 shadow-lg">
              <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
              <img className="img-cover" src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1400&auto=format&fit=crop" alt="Dala Stop Over exterior" loading="lazy" decoding="async" />
            </div>
            <div>
              <span className="px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase mb-6 inline-block">Our story</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight mb-6">A stop worth making</h2>
              <p className="text-stone-600 text-base leading-relaxed mb-6">Dala Stop Over sits on the edge of Nairobi, where the city meets the open land. We cook over wood and charcoal, source from Kenyan shambas, and believe a meal should never be rushed. Come for the fire. Stay for the conversation.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#reservations" className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600">Make a reservation</a>
                <a href="#" className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-stone-300 text-stone-900 text-sm font-medium transition-all duration-300 hover:bg-stone-100">Our location</a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="contact" className="py-24 md:py-32 bg-stone-900 text-stone-100 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-15" />
        <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-10 text-center">
          <span className="px-4 py-1.5 rounded-full bg-dala-400 text-dala-300 text-[12px] font-medium inline-block mb-6">Visit us</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-white tracking-tight mb-8">Dala Stop Over</h2>
          <p className="text-stone-400 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">Karen, Nairobi • Open Tue–Sun, 12:00 – 22:00 • Closed Mondays</p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <a href="mailto:hello@dalastopover.co.ke" className="text-dala-400 text-sm font-medium underline-anim hover:text-white transition-colors">hello@dalastopover.co.ke</a>
            <a href="tel:+254700000000" className="text-dala-400 text-sm font-medium hover:text-white transition-colors">+254 700 000 000</a>
            <a href="#" className="text-dala-400 text-sm font-medium underline-anim hover:text-white transition-colors">Reserve a table</a>
          </div>
        </div>
      </section>
    </div>
  );
}