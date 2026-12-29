import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const stories = [
  {
    id: 1,
    category: 'Fire',
    title: 'Nyama choma, done slow',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop',
    excerpt: 'Slow-roasted goat over open wood fire, served with ugali and kachumbari.',
  },
  {
    id: 2,
    category: 'Catch',
    title: 'Lake Victoria tilapia',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f43a0ae38?q=80&w=1000&auto=format&fit=crop',
    excerpt: 'Fresh tilapia grilled with charred lemon and coconut rice.',
  },
  {
    id: 3,
    category: 'Staple',
    title: 'Ugali, reimagined',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1000&auto=format&fit=crop',
    excerpt: 'Traditional maize meal porridge with sautéed collard greens.',
  },
  {
    id: 4,
    category: 'Beverage',
    title: 'Kenyan coffee, black',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop',
    excerpt: 'Single-origin Murang’a coffee, served black or with milk.',
  },
  {
    id: 5,
    category: 'Garden',
    title: 'Sukuma wiki from the shamba',
    image: 'https://images.unsplash.com/photo-1551218848-fe10-9d7798203f97?q=80&w=1000&auto=format&fit=crop',
    excerpt: 'Collard greens with onions, tomatoes, and coconut oil.',
  },
];

const menuItems = [
  {
    id: 1,
    name: 'Grilled tilapia',
    description: 'Lake Victoria tilapia, charred lemon, kachumbari.',
    price: 'KES 1,450',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 2,
    name: 'Nyama choma',
    description: 'Slow-roasted goat, ugali, kachumbari, pili pili.',
    price: 'KES 1,850',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f43a0ae38?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 3,
    name: 'Sukuma wiki',
    description: 'Collard greens, onions, tomatoes, coconut oil.',
    price: 'KES 650',
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 4,
    name: 'Ugali & sukuma',
    description: 'Maize meal porridge with sautéed greens.',
    price: 'KES 450',
    image: 'https://images.unsplash.com/photo-1585554718727-a43714165840?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 5,
    name: 'Mandazi',
    description: 'Swahili coconut doughnuts, cardamom sugar.',
    price: 'KES 350',
    image: 'https://images.unsplash.com/photo-1544787219-7f49ccb49f26?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 6,
    name: 'Kenyan coffee',
    description: 'Single-origin Murang’a, black or with milk.',
    price: 'KES 300',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1000&auto=format&fit=crop',
  },
];

export default function Home() {
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleItems((prev) => new Set([...prev, Number(entry.target.id)]));
          }
        });
      },
      { threshold: 0.15 },
    );

    document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative">
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-10 md:py-8">
          <NavLink
            to="/"
            className="flex items-center gap-2"
            end
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-dala-600"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span className="font-display text-xl font-bold tracking-tight text-stone-900">
              Dala Stop Over
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-8 text-sm font-body">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`} end>
              Home
            </NavLink>
            <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`}>
              Menu
            </NavLink>
            <NavLink to="/reservations" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`}>
              Reservations
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <a
              href="/reservations"
              className="px-5 py-2.5 rounded-full border border-dala-500 text-dala-600 text-sm font-medium transition-all duration-300 hover:bg-dala-600 hover:text-white"
            >
              Reserve
            </a>
            <a
              href="/login"
              className="px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600"
            >
              Sign in
            </a>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <section id="home" className="relative overflow-hidden" style={{ minHeight: '70vh', minWidth: '500px' }}>
        <div className="absolute inset-0 bg-amber-200 blur-[20px] opacity-45" />
        <img
          className="absolute inset-0 w-full h-full object-cover object-center"
          src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2070&auto=format&fit=crop"
          alt="Nyama choma over open fire"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-50/95 via-stone-50/60 to-transparent z-10" />
        <div className="relative z-20 flex flex-col items-start justify-end px-6 md:px-10 pb-12 md:pb-20 h-full max-w-6xl mx-auto">
          <span className="inline-block mb-4 px-4 py-1.5 rounded-full bg-dala-500/20 border border-dala-300 text-dala-600 text-[12px] font-medium tracking-wide uppercase">
            Kisumu • Kisumu
          </span>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-stone-900 leading-tight mb-6 max-w-[60ch]">
            Modern Kenyan kitchen.<br />
            Open fire. Slow service.
          </h1>
          <p className="text-stone-600 text-lg md:text-xl max-w-[45ch] mb-8 leading-relaxed">
            Seasonal produce from Kenyan farms, cooked over wood and charcoal, served without rush.
          </p>
          <div className="flex items-center gap-4 mb-8">
            <NavLink
              to="/login"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-stone-300 text-stone-900 text-sm font-medium transition-all duration-300 hover:bg-stone-100"
            >
              Sign in
            </NavLink>
            <NavLink
              to="/menu"
              className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-white text-stone-900 font-medium text-base transition-all duration-300 hover:bg-dala-600 hover:text-white shadow-sm hover:shadow-md"
            >
              View the menu
            </NavLink>
          </div>
        </div>
      </section>

      <section id="stories" className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 md:mb-20 gap-6">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight">
                From the kitchen
              </h2>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed max-w-md">
                Stories behind the plates — the farmers, the fire, and the seasons.
              </p>
            </div>
            <a href="#stories" className="pill underline-anim">
              See all
            </a>
          </div>

    <div className="relative pt-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.map((story) => (
                <div
                  key={story.id}
                  id={story.id.toString()}
                  className={`group relative h-full aspect-[298/409] overflow-hidden rounded-none bg-stone-200 fade-up ${visibleItems.has(story.id) ? 'visible' : ''}`}
                >
                  <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
                  <img
                    className="img-cover"
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent z-10" />
                  <div className="absolute bottom-0 left-0 p-6 md:p-8 z-20 w-full">
                    <span className="pill mb-3 block">{story.category}</span>
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight mb-2">
                      {story.title}
                    </h3>
                    <a href="#" className="text-sm text-stone-300 underline-anim">
                      Read more →
                    </a>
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
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight">
                The menu
              </h2>
              <p className="mt-3 text-stone-600 text-sm leading-relaxed max-w-md">
                Changes with the season. Ask us what’s on the fire tonight.
              </p>
            </div>
            <a href="#" className="pill underline-anim">
              Full menu
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {menuItems.map((item) => (
              <article key={item.id} className="group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 mb-4">
                  <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
                  <img className="img-cover" src={item.image} alt={item.name} loading="lazy" decoding="async" />
                </div>
                <h3 className="font-display text-xl font-bold text-stone-900 mb-1 group-hover:text-dala-600 transition-colors">
                  {item.name}
                </h3>
                <p className="text-stone-600 text-sm mb-3">{item.description}</p>
                <span className="text-dala-600 font-medium text-sm">{item.price}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone-200 shadow-lg">
              <div className="absolute inset-0 bg-amber-100 blur-[20px] opacity-45" />
              <img
                className="img-cover"
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1400&auto=format&fit=crop"
                alt="Dala Stop Over exterior"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div>
              <span className="pill mb-6 inline-block">Our story</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 tracking-tight mb-6">
                A stop worth making
              </h2>
              <p className="text-stone-600 text-base leading-relaxed mb-6">
                Dala Stop Over sits on the edge of Nairobi, where the city meets the open land. We cook
                over wood and charcoal, source from Kenyan shambas, and believe a meal should never be
                rushed. Come for the fire. Stay for the conversation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#reservations"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600"
                >
                  Make a reservation
                </a>
                <a
                  href="#"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-stone-300 text-stone-900 text-sm font-medium transition-all duration-300 hover:bg-stone-100"
                >
                  Our location
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="py-24 md:py-32 bg-stone-900 text-stone-100 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-15"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-10 text-center">
          <span className="pill mb-6 inline-block border-dala-400 text-dala-300">
            Visit us
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-white tracking-tight mb-8">
            Dala Stop Over
          </h2>
          <p className="text-stone-400 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
            Kisumu • Open Tue–Sun, 12:00 – 22:00 • Closed Mondays
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <a
              href="mailto:hello@dalastopover.co.ke"
              className="text-dala-400 text-sm font-medium underline-anim hover:text-white transition-colors"
            >
              hello@dalastopover.co.ke
            </a>
            <a
              href="tel:+254700000000"
              className="text-dala-400 text-sm font-medium underline-anim hover:text-white transition-colors"
            >
              +254 700 000 000
            </a>
            <a
              href="#"
              className="text-dala-400 text-sm font-medium underline-anim hover:text-white transition-colors"
            >
              Reserve a table
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
