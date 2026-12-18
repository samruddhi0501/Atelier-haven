import { ArrowRight, CheckCircle2, Compass, Layers, ShieldCheck } from 'lucide-react';
import { CategoryRecord, DesignRecord, ProductRecord } from '../types/tracker';
import { IMG_LIVING, IMG_KITCHEN } from '../data/seedData';
import { formatINR } from '../utils/currency';
import { MediaFrame } from './MediaFrame';
import { PortalRoute } from './AuthViews';

interface LandingPageProps {
  categories: CategoryRecord[];
  designs: DesignRecord[];
  products: ProductRecord[];
  onNavigateAuth: (route: PortalRoute) => void;
}

export function LandingPage({ categories, designs, products, onNavigateAuth }: LandingPageProps) {
  const featuredDesigns = designs.filter((d) => d.available).slice(0, 3);
  const featuredProducts = products.filter((p) => p.available).slice(0, 3);

  const getCategoryName = (catId: number) =>
    categories.find((c) => c.id === catId)?.name ?? 'Studio Collection';

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1E1D1B]">
      {/* Top Bar Contract: Brand — Nav Links — Primary Action */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#DFD6C7]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a href="#top" className="font-display text-2xl font-bold tracking-tight text-[#1E1D1B] whitespace-nowrap shrink-0">
            Atelier Haven
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C5852]">
            <a href="#collections" className="hover:text-[#1E1D1B] transition-colors whitespace-nowrap shrink-0">
              Collections
            </a>
            <a href="#furnishings" className="hover:text-[#1E1D1B] transition-colors whitespace-nowrap shrink-0">
              Furnishings
            </a>
            <a href="#workflow" className="hover:text-[#1E1D1B] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <button
              type="button"
              onClick={() => onNavigateAuth('client-login')}
              className="hover:text-[#1E1D1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Client Login
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('admin-login')}
              className="hover:text-[#1E1D1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin Login
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAuth('client-register')}
              className="px-4 py-2 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split Section */}
      <section id="top" className="max-w-7xl mx-auto px-6 pt-12 pb-10">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#DFD6C7] rounded-xl p-8 sm:p-10">
            <div className="space-y-5">
              <div className="text-xs font-medium text-[#9E7B42]">
                Architectural Interiors · Order &amp; Execution Tracker
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#1E1D1B] [text-wrap:balance]">
                Thoughtful spaces, tracked from concept to handover.
              </h1>
              <p className="text-[15px] text-[#5C5852] leading-relaxed">
                Explore curated room designs, commission bespoke furniture and lighting, and follow live studio work-order milestones in one unified portal.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateAuth('client-login')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1E1D1B] hover:bg-[#33312E] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Client Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('client-register')}
                  className="px-5 py-3 rounded-lg border border-[#DFD6C7] hover:bg-[#EFE9DF] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Create Account
                </button>
              </div>
              <div className="text-xs text-[#5C5852] pt-1">
                Studio Director?{' '}
                <button
                  type="button"
                  onClick={() => onNavigateAuth('admin-login')}
                  className="text-[#9E7B42] font-semibold hover:underline cursor-pointer"
                >
                  Sign in to Admin Console
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#DFD6C7] min-h-[340px]">
            <MediaFrame
              src={IMG_LIVING}
              alt="Sunlit luxury minimalist living room with limestone hearth and walnut joinery"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Studio Metrics Strip */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {[
            { label: 'Curated Room Packages', value: `${designs.length} Active Concepts`, sub: 'Living, Bedroom, Kitchen & Turnkey' },
            { label: 'Signature Furnishings', value: `${products.length} Studio SKUs`, sub: 'Bouclé seating, brass & alabaster' },
            { label: 'Transparent Pricing', value: 'All Amounts in INR (₹)', sub: 'Cash on Delivery & Pay Later' },
            { label: 'Live Execution Tracking', value: 'Real-Time Milestones', sub: 'Synchronized with studio work orders' },
          ].map((item) => (
            <div key={item.label} className="bg-white border border-[#DFD6C7] rounded-xl p-5">
              <div className="text-xs text-[#5C5852]">{item.label}</div>
              <div className="font-display text-2xl font-semibold text-[#1E1D1B] mt-1">{item.value}</div>
              <div className="text-xs text-[#5C5852] mt-1">{item.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Interior Designs Collection */}
      <section id="collections" className="max-w-7xl mx-auto px-6 py-12 border-t border-[#DFD6C7]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs text-[#9E7B42] font-medium">Signature Room Concepts</div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">Featured Interior Designs</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateAuth('client-login')}
            className="text-sm font-medium text-[#1E1D1B] hover:text-[#9E7B42] transition-colors cursor-pointer"
          >
            Sign in to browse all designs →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDesigns.map((d) => (
            <div
              key={d.id}
              className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
            >
              <MediaFrame src={d.imageUrl} alt={d.name} className="w-full aspect-[4/3] object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs text-[#5C5852]">{getCategoryName(d.categoryId)}</div>
                  <h3 className="font-display text-2xl font-semibold mt-1">{d.name}</h3>
                  <p className="text-sm text-[#5C5852] mt-1.5 line-clamp-2">{d.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#EFE9DF]">
                  <span className="font-mono-tabular text-base font-semibold">{formatINR(d.price)}</span>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('client-login')}
                    className="px-3.5 py-1.5 rounded-lg border border-[#DFD6C7] hover:bg-[#EFE9DF] text-xs font-medium transition-colors cursor-pointer"
                  >
                    Commission Design
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Products Showcase */}
      <section id="furnishings" className="max-w-7xl mx-auto px-6 py-12 border-t border-[#DFD6C7]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs text-[#9E7B42] font-medium">Bespoke Pieces</div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">Furniture &amp; Lighting Catalog</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateAuth('client-login')}
            className="text-sm font-medium text-[#1E1D1B] hover:text-[#9E7B42] transition-colors cursor-pointer"
          >
            Open Storefront →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
            >
              <MediaFrame src={p.imageUrl} alt={p.name} className="w-full aspect-[4/3] object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs text-[#5C5852]">
                    {getCategoryName(p.categoryId)} · In Stock ({p.stockQuantity})
                  </div>
                  <h3 className="font-display text-2xl font-semibold mt-1">{p.name}</h3>
                  <p className="text-sm text-[#5C5852] mt-1.5 line-clamp-2">{p.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#EFE9DF]">
                  <span className="font-mono-tabular text-base font-semibold">{formatINR(p.price)}</span>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('client-login')}
                    className="px-3.5 py-1.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Order Piece
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works / Synchronized Workflow */}
      <section id="workflow" className="max-w-7xl mx-auto px-6 py-12 border-t border-[#DFD6C7]">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#DFD6C7]">
            <MediaFrame
              src={IMG_KITCHEN}
              alt="Honed travertine kitchen island with quarter-sawn oak millwork"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="text-xs text-[#9E7B42] font-medium">End-to-End Studio Synchronization</div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Built for seamless coordination between clients and studio teams.
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  icon: Compass,
                  title: '01. Browse & Save to Wishlist',
                  desc: 'Clients register an account, filter curated room designs and furnishings by category, and maintain a persistent wishlist and cart.',
                },
                {
                  icon: Layers,
                  title: '02. Place Orders with Transparent Terms',
                  desc: 'Checkout generates a unique order ID with itemized pricing in ₹, inventory updates, and clear Cash on Delivery or Pay Later payment status.',
                },
                {
                  icon: CheckCircle2,
                  title: '03. Track Live Work Order Progress',
                  desc: 'Administrators assign project engineers and post progress percentages that appear immediately inside the client’s Track My Project view.',
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="bg-white border border-[#DFD6C7] rounded-xl p-5 flex gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#EFE9DF] text-[#9E7B42] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base text-[#1E1D1B]">{step.title}</h3>
                      <p className="text-sm text-[#5C5852] mt-1">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dual Portal Callout & Footer */}
      <footer className="border-t border-[#DFD6C7] bg-white mt-8">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-display text-2xl font-bold text-[#1E1D1B]">Atelier Haven</div>
            <p className="text-xs text-[#5C5852] mt-1">
              Interior Design Order Tracker · Real Estate &amp; Housing Studio Platform
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateAuth('client-login')}
              className="px-4 py-2 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              Client Login
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('client-register')}
              className="px-4 py-2 rounded-lg border border-[#DFD6C7] hover:bg-[#EFE9DF] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              Register Client
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('admin-login')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E1D1B] hover:bg-[#33312E] text-[#FAF8F4] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
