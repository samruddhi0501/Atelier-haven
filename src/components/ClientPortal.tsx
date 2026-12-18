import { useState, FormEvent } from 'react';
import {
  Home,
  Compass,
  Package,
  Heart,
  ShoppingBag,
  Receipt,
  ClipboardCheck,
  User,
  LogOut,
  Plus,
  Minus,
  Trash2,
} from 'lucide-react';
import {
  CartItemRecord,
  CategoryRecord,
  ClientRecord,
  CustomerOrderRecord,
  DesignRecord,
  PaymentMethod,
  ProductRecord,
  WishlistItemRecord,
  WorkOrderRecord,
} from '../types/tracker';
import { MediaFrame } from './MediaFrame';
import { formatINR } from '../utils/currency';

export type ClientSection =
  | 'home'
  | 'designs'
  | 'products'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'orders'
  | 'projects'
  | 'profile';

interface ClientPortalProps {
  client: ClientRecord;
  categories: CategoryRecord[];
  designs: DesignRecord[];
  products: ProductRecord[];
  cart: CartItemRecord[];
  wishlist: WishlistItemRecord[];
  orders: CustomerOrderRecord[];
  workOrders: WorkOrderRecord[];
  onLogout: () => void;
  onAddToCart: (itemType: 'DESIGN' | 'PRODUCT', itemId: number) => void;
  onUpdateCartQty: (cartId: number, qty: number) => void;
  onRemoveCart: (cartId: number) => void;
  onAddToWishlist: (itemType: 'DESIGN' | 'PRODUCT', itemId: number) => void;
  onRemoveWishlist: (wishId: number) => void;
  onMoveWishlistToCart: (wishId: number) => void;
  onPlaceOrder: (payload: {
    deliveryAddress: string;
    contactPhone: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => { error?: string; orderNumber?: string };
  onUpdateProfile: (fullName: string, phone: string, address: string) => void;
  onChangePassword: (currentPassword: string, newPassword: string) => string | null;
}

export function ClientPortal(props: ClientPortalProps) {
  const [section, setSection] = useState<ClientSection>('home');
  const [flash, setFlash] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailDesign, setDetailDesign] = useState<DesignRecord | null>(null);

  // Checkout state
  const [deliveryAddress, setDeliveryAddress] = useState(props.client.address);
  const [contactPhone, setContactPhone] = useState(props.client.phone);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [orderNotes, setOrderNotes] = useState('');

  // Profile state
  const [profName, setProfName] = useState(props.client.fullName);
  const [profPhone, setProfPhone] = useState(props.client.phone);
  const [profAddress, setProfAddress] = useState(props.client.address);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const notify = (type: 'ok' | 'err', text: string) => setFlash({ type, text });

  const activeCategories = props.categories.filter((c) => c.active);
  const activeDesigns = props.designs.filter((d) => {
    const cat = props.categories.find((c) => c.id === d.categoryId);
    if (!d.available || !cat?.active) return false;
    if (categoryFilter > 0 && d.categoryId !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
    }
    return true;
  });

  const activeProducts = props.products.filter((p) => {
    const cat = props.categories.find((c) => c.id === p.categoryId);
    if (!p.available || !cat?.active) return false;
    if (categoryFilter > 0 && p.categoryId !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    }
    return true;
  });

  const getCategoryName = (catId: number) =>
    props.categories.find((c) => c.id === catId)?.name ?? 'Studio Collection';

  const resolvedCart = props.cart
    .map((ci) => {
      const item =
        ci.itemType === 'DESIGN'
          ? props.designs.find((d) => d.id === ci.itemId)
          : props.products.find((p) => p.id === ci.itemId);
      if (!item) return null;
      return {
        ...ci,
        name: item.name,
        imageUrl: item.imageUrl,
        unitPrice: item.price,
        categoryName: getCategoryName(item.categoryId),
        lineTotal: item.price * ci.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const cartCount = resolvedCart.reduce((sum, x) => sum + x.quantity, 0);
  const cartTotal = resolvedCart.reduce((sum, x) => sum + x.lineTotal, 0);

  const resolvedWishlist = props.wishlist
    .map((wi) => {
      const item =
        wi.itemType === 'DESIGN'
          ? props.designs.find((d) => d.id === wi.itemId)
          : props.products.find((p) => p.id === wi.itemId);
      if (!item) return null;
      return {
        ...wi,
        name: item.name,
        imageUrl: item.imageUrl,
        unitPrice: item.price,
        categoryName: getCategoryName(item.categoryId),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const navItems: { id: ClientSection; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'designs', label: 'Explore Designs', icon: Compass },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
    { id: 'orders', label: 'My Orders', icon: Receipt },
    { id: 'projects', label: 'Track My Project', icon: ClipboardCheck },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAF8F4]">
      <aside className="w-full md:w-64 shrink-0 bg-white border-r border-[#DFD6C7] flex flex-col justify-between p-5">
        <div>
          <div className="pb-5 mb-5 border-b border-[#DFD6C7] px-2">
            <div className="font-display text-2xl font-bold tracking-tight text-[#1E1D1B]">Atelier Haven</div>
            <div className="text-xs text-[#5C5852] mt-0.5">Client Portal</div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id || (section === 'checkout' && item.id === 'cart');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setFlash(null);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EFE9DF] text-[#9E7B42] font-semibold'
                      : 'text-[#1E1D1B] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span className="font-mono-tabular text-xs">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-6 border-t border-[#DFD6C7] space-y-2">
          <div className="px-3 text-xs text-[#5C5852] truncate">{props.client.fullName}</div>
          <button
            type="button"
            onClick={props.onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#991B1B] hover:bg-[#FEF2F2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-6 md:p-10 max-w-7xl">
        {flash && (
          <div
            className={`mb-6 p-3.5 rounded-lg border text-sm ${
              flash.type === 'ok'
                ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {flash.text}
          </div>
        )}

        {/* 1. CLIENT HOME */}
        {section === 'home' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold">Welcome, {props.client.fullName}</h1>
                <p className="text-sm text-[#5C5852] mt-1">
                  Explore architectural room concepts, order furnishings, and check your project status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection('designs')}
                className="px-4 py-2.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                Explore Designs
              </button>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
              <h2 className="font-display text-2xl font-semibold mb-4">Popular Categories</h2>
              <div className="flex flex-wrap gap-2">
                {activeCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat.id);
                      setSection('designs');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-[#DFD6C7] hover:bg-[#EFE9DF] text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-3xl font-semibold mb-4">Featured &amp; Recently Added Designs</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {props.designs.filter((d) => d.available).slice(0, 3).map((d) => (
                  <div key={d.id} className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col">
                    <MediaFrame src={d.imageUrl} alt={d.name} className="w-full aspect-[4/3] object-cover" />
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#5C5852]">{getCategoryName(d.categoryId)}</div>
                        <h3 className="font-display text-2xl font-semibold mt-1">{d.name}</h3>
                        <p className="text-sm text-[#5C5852] mt-1 line-clamp-2">{d.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-[#EFE9DF]">
                        <span className="font-mono-tabular font-semibold">{formatINR(d.price)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailDesign(d);
                            setSection('designs');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl font-semibold">Current Order Status</h2>
                <button type="button" onClick={() => setSection('orders')} className="text-xs font-semibold text-[#9E7B42] hover:underline cursor-pointer">
                  View All Orders
                </button>
              </div>
              {props.orders.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="py-2">Order #</th><th className="py-2">Date</th><th className="py-2">Status</th><th className="py-2">Payment</th><th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.orders.slice(0, 3).map((o) => (
                      <tr key={o.id} className="border-b border-[#F2ECE3] last:border-b-0">
                        <td className="py-2.5 font-mono-tabular text-xs">{o.orderNumber}</td>
                        <td className="py-2.5 font-mono-tabular text-xs">{o.orderDate}</td>
                        <td className="py-2.5 font-medium">{o.orderStatus}</td>
                        <td className="py-2.5">{o.paymentStatus}</td>
                        <td className="py-2.5 text-right font-mono-tabular">{formatINR(o.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-[#5C5852]">You have not placed any orders yet.</p>
              )}
            </div>
          </div>
        )}

        {/* 2. EXPLORE DESIGNS */}
        {section === 'designs' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Explore Interior Designs</h1>
              <p className="text-sm text-[#5C5852] mt-1">Browse active room concepts curated by our studio.</p>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-4 flex flex-wrap gap-3">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search designs..."
                className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm max-w-xs w-full"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(Number(e.target.value))}
                className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
              >
                <option value={0}>All Categories</option>
                {activeCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {detailDesign && (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 grid md:grid-cols-2 gap-6 items-center">
                <MediaFrame src={detailDesign.imageUrl} alt={detailDesign.name} className="w-full aspect-[4/3] object-cover rounded-lg" />
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-[#5C5852]">{getCategoryName(detailDesign.categoryId)}</span>
                    <button type="button" onClick={() => setDetailDesign(null)} className="text-xs underline cursor-pointer">Close</button>
                  </div>
                  <h2 className="font-display text-3xl font-semibold">{detailDesign.name}</h2>
                  <p className="text-sm text-[#5C5852] leading-relaxed">{detailDesign.description}</p>
                  <div className="font-mono-tabular text-2xl font-semibold">{formatINR(detailDesign.price)}</div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        props.onAddToCart('DESIGN', detailDesign.id);
                        notify('ok', `"${detailDesign.name}" added to your cart.`);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        props.onAddToWishlist('DESIGN', detailDesign.id);
                        notify('ok', `"${detailDesign.name}" saved to wishlist.`);
                      }}
                      className="px-4 py-2 rounded-lg border border-[#DFD6C7] text-sm font-medium hover:bg-[#EFE9DF] cursor-pointer"
                    >
                      Add to Wishlist
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeDesigns.map((d) => (
                <div key={d.id} className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col">
                  <MediaFrame src={d.imageUrl} alt={d.name} className="w-full aspect-[4/3] object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#5C5852]">{getCategoryName(d.categoryId)}</div>
                      <h3 className="font-display text-2xl font-semibold mt-1">{d.name}</h3>
                      <p className="text-sm text-[#5C5852] mt-1 line-clamp-2">{d.description}</p>
                    </div>
                    <div className="space-y-3 pt-3 border-t border-[#EFE9DF]">
                      <div className="font-mono-tabular text-lg font-semibold">{formatINR(d.price)}</div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setDetailDesign(d)} className="px-2.5 py-1.5 rounded-lg border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer">
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            props.onAddToWishlist('DESIGN', d.id);
                            notify('ok', `Saved "${d.name}" to wishlist.`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer"
                        >
                          Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            props.onAddToCart('DESIGN', d.id);
                            notify('ok', `Added "${d.name}" to cart.`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#9E7B42] text-white text-xs font-medium hover:bg-[#856532] cursor-pointer"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. PRODUCTS */}
        {section === 'products' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Architectural Furnishings &amp; Products</h1>
              <p className="text-sm text-[#5C5852] mt-1">Available furniture, lighting, and material pieces from studio stock.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeProducts.map((p) => (
                <div key={p.id} className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col">
                  <MediaFrame src={p.imageUrl} alt={p.name} className="w-full aspect-[4/3] object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#5C5852]">
                        {getCategoryName(p.categoryId)} · {p.stockQuantity > 0 ? `In Stock (${p.stockQuantity})` : 'Out of Stock'}
                      </div>
                      <h3 className="font-display text-2xl font-semibold mt-1">{p.name}</h3>
                      <p className="text-sm text-[#5C5852] mt-1 line-clamp-2">{p.description}</p>
                    </div>
                    <div className="space-y-3 pt-3 border-t border-[#EFE9DF]">
                      <div className="font-mono-tabular text-lg font-semibold">{formatINR(p.price)}</div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            props.onAddToWishlist('PRODUCT', p.id);
                            notify('ok', `Saved "${p.name}" to wishlist.`);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer"
                        >
                          Add to Wishlist
                        </button>
                        <button
                          type="button"
                          disabled={p.stockQuantity <= 0}
                          onClick={() => {
                            props.onAddToCart('PRODUCT', p.id);
                            notify('ok', `Added "${p.name}" to cart.`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#9E7B42] disabled:opacity-40 text-white text-xs font-medium hover:bg-[#856532] cursor-pointer"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. WISHLIST */}
        {section === 'wishlist' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Saved Wishlist</h1>
              <p className="text-sm text-[#5C5852] mt-1">Persisted under your client account.</p>
            </div>
            {resolvedWishlist.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {resolvedWishlist.map((w) => (
                  <div key={w.id} className="bg-white border border-[#DFD6C7] rounded-xl overflow-hidden flex flex-col">
                    <MediaFrame src={w.imageUrl} alt={w.name} className="w-full aspect-[4/3] object-cover" />
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#5C5852]">{w.itemType} · {w.categoryName}</div>
                        <h3 className="font-display text-2xl font-semibold mt-1">{w.name}</h3>
                      </div>
                      <div className="space-y-3 pt-3 border-t border-[#EFE9DF]">
                        <div className="font-mono-tabular text-lg font-semibold">{formatINR(w.unitPrice)}</div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              props.onMoveWishlistToCart(w.id);
                              notify('ok', `Moved "${w.name}" to your cart.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#9E7B42] text-white text-xs font-medium cursor-pointer"
                          >
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              props.onRemoveWishlist(w.id);
                              notify('ok', 'Removed from wishlist.');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 text-sm text-[#5C5852]">
                Your wishlist is empty. Save designs or products while browsing.
              </div>
            )}
          </div>
        )}

        {/* 5. CART */}
        {section === 'cart' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Shopping Cart</h1>
              <p className="text-sm text-[#5C5852] mt-1">Review quantities before proceeding to checkout.</p>
            </div>
            {resolvedCart.length > 0 ? (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                        <th className="py-3">Item</th><th className="py-3">Type</th><th className="py-3">Price</th><th className="py-3">Quantity</th><th className="py-3">Line Total</th><th className="py-3 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resolvedCart.map((item) => (
                        <tr key={item.id} className="border-b border-[#F2ECE3]">
                          <td className="py-3.5">
                            <div className="flex items-center gap-3">
                              <MediaFrame src={item.imageUrl} alt={item.name} className="w-16 h-12 rounded object-cover shrink-0" />
                              <div>
                                <div className="font-semibold">{item.name}</div>
                                <div className="text-xs text-[#5C5852]">{item.categoryName}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 text-xs">{item.itemType}</td>
                          <td className="py-3.5 font-mono-tabular">{formatINR(item.unitPrice)}</td>
                          <td className="py-3.5">
                            <div className="inline-flex items-center gap-2">
                              <button type="button" onClick={() => props.onUpdateCartQty(item.id, item.quantity - 1)} className="p-1.5 rounded border border-[#DFD6C7] cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                              <span className="font-mono-tabular w-6 text-center">{item.quantity}</span>
                              <button type="button" onClick={() => props.onUpdateCartQty(item.id, item.quantity + 1)} className="p-1.5 rounded border border-[#DFD6C7] cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                            </div>
                          </td>
                          <td className="py-3.5 font-mono-tabular font-semibold">{formatINR(item.lineTotal)}</td>
                          <td className="py-3.5 text-right">
                            <button type="button" onClick={() => props.onRemoveCart(item.id)} className="p-2 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-6 pt-4 border-t border-[#DFD6C7]">
                  <div>
                    <div className="text-xs text-[#5C5852]">Subtotal &amp; Total Amount</div>
                    <div className="font-mono-tabular text-2xl font-bold">{formatINR(cartTotal)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('checkout')}
                    className="px-5 py-2.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-3">
                <p className="text-sm text-[#5C5852]">Your shopping cart is empty.</p>
                <button type="button" onClick={() => setSection('designs')} className="px-4 py-2 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer">
                  Explore Designs
                </button>
              </div>
            )}
          </div>
        )}

        {/* CHECKOUT */}
        {section === 'checkout' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Order Checkout</h1>
              <p className="text-sm text-[#5C5852] mt-1">Cash on Delivery / Pay Later with transparent Payment Pending tracking.</p>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  const res = props.onPlaceOrder({
                    deliveryAddress,
                    contactPhone,
                    paymentMethod,
                    notes: orderNotes,
                  });
                  if (res.error) notify('err', res.error);
                  else {
                    notify('ok', `Order ${res.orderNumber} placed! Payment status: Pending (${paymentMethod}).`);
                    setSection('orders');
                  }
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Delivery &amp; Payment</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Contact Phone</label>
                  <input required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Delivery / Project Address</label>
                  <textarea required rows={3} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Method</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    <option value="Cash on Delivery">Cash on Delivery (Payment Pending)</option>
                    <option value="Pay Later">Pay Later / Studio Invoice (Payment Pending)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Notes (Optional)</label>
                  <textarea rows={2} value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer">
                  Place Order
                </button>
              </form>

              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4 h-fit">
                <h2 className="font-display text-2xl font-semibold">Order Summary</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="py-2">Item</th><th className="py-2">Qty</th><th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resolvedCart.map((c) => (
                      <tr key={c.id} className="border-b border-[#F2ECE3]">
                        <td className="py-2.5">{c.name}</td>
                        <td className="py-2.5 font-mono-tabular">{c.quantity}</td>
                        <td className="py-2.5 text-right font-mono-tabular">{formatINR(c.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex justify-between items-center pt-3 border-t border-[#DFD6C7]">
                  <span className="text-sm font-semibold">Total Amount (Payment Pending)</span>
                  <span className="font-mono-tabular text-2xl font-bold">{formatINR(cartTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. MY ORDERS */}
        {section === 'orders' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">My Orders</h1>
              <p className="text-sm text-[#5C5852] mt-1">Only orders placed under your account appear here.</p>
            </div>
            {props.orders.length > 0 ? (
              props.orders.map((o) => (
                <div key={o.id} className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap justify-between gap-3 pb-3 border-b border-[#EFE9DF]">
                    <div>
                      <div className="font-mono-tabular text-base font-semibold">{o.orderNumber}</div>
                      <div className="font-mono-tabular text-xs text-[#5C5852]">Placed {o.orderDate}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">Order: {o.orderStatus} · Payment: {o.paymentStatus}</div>
                      <div className="font-mono-tabular text-lg font-bold">{formatINR(o.totalAmount)}</div>
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#EFE9DF] text-left text-xs text-[#5C5852]">
                        <th className="py-2">Item</th><th className="py-2">Type</th><th className="py-2">Qty</th><th className="py-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.items.map((it, i) => (
                        <tr key={i} className="border-b border-[#F7F3EC] last:border-b-0">
                          <td className="py-2.5">{it.itemName}</td>
                          <td className="py-2.5 text-xs">{it.itemType}</td>
                          <td className="py-2.5 font-mono-tabular">{it.quantity}</td>
                          <td className="py-2.5 text-right font-mono-tabular">{formatINR(it.lineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-xs text-[#5C5852]">
                    Delivery Address: {o.deliveryAddress} · Method: {o.paymentMethod}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 text-sm text-[#5C5852]">You have no orders yet.</div>
            )}
          </div>
        )}

        {/* 7. TRACK MY PROJECT */}
        {section === 'projects' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Track My Project</h1>
              <p className="text-sm text-[#5C5852] mt-1">Live studio milestones for your active work orders.</p>
            </div>
            {props.workOrders.length > 0 ? (
              props.workOrders.map((wo) => (
                <div key={wo.id} className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <div className="font-mono-tabular text-xs text-[#5C5852]">Work Order {wo.workOrderCode}</div>
                      <h2 className="font-display text-2xl font-semibold mt-0.5">{wo.projectName}</h2>
                      <p className="text-sm text-[#5C5852] mt-1">{wo.projectDescription}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{wo.workStatus} · <span className="font-mono-tabular">{wo.progressPercentage}%</span></div>
                      <div className="font-mono-tabular text-xs text-[#5C5852] mt-1">Start: {wo.startDate}</div>
                      <div className="font-mono-tabular text-xs text-[#5C5852]">Target: {wo.expectedCompletionDate}</div>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded bg-[#EFE9DF] overflow-hidden">
                    <div className="h-full bg-[#9E7B42]" style={{ width: `${wo.progressPercentage}%` }} />
                  </div>
                  <div className="pt-2 space-y-2">
                    <h3 className="text-sm font-semibold">Project Updates</h3>
                    {wo.updates.map((u) => (
                      <div key={u.id} className="py-2.5 border-t border-[#EFE9DF] flex justify-between gap-4 text-sm">
                        <div>
                          <div className="font-medium">{u.statusSnapshot} ({u.progressPercentage}%)</div>
                          <div className="text-[#5C5852]">{u.clientVisibleNote}</div>
                        </div>
                        <div className="font-mono-tabular text-xs text-[#5C5852] shrink-0">{u.createdAt}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 text-sm text-[#5C5852]">
                No work orders are currently assigned to your account.
              </div>
            )}
          </div>
        )}

        {/* 8. MY PROFILE */}
        {section === 'profile' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">My Profile</h1>
              <p className="text-sm text-[#5C5852] mt-1">Update your personal contact information and password.</p>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onUpdateProfile(profName, profPhone, profAddress);
                  notify('ok', 'Profile updated.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Personal Information</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email</label>
                  <input disabled value={props.client.email} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] bg-[#FAF8F4] text-sm text-[#5C5852]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input required value={profName} onChange={(e) => setProfName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone Number</label>
                  <input required value={profPhone} onChange={(e) => setProfPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Address</label>
                  <textarea required rows={3} value={profAddress} onChange={(e) => setProfAddress(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer">Save Profile</button>
              </form>

              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  if (newPass.length < 6 || newPass !== confirmPass) {
                    notify('err', 'New passwords must match and be at least 6 characters.');
                    return;
                  }
                  const err = props.onChangePassword(curPass, newPass);
                  if (err) notify('err', err);
                  else {
                    notify('ok', 'Password updated.');
                    setCurPass('');
                    setNewPass('');
                    setConfirmPass('');
                  }
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4 h-fit"
              >
                <h2 className="font-display text-2xl font-semibold">Change Password</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Current Password</label>
                  <input required type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">New Password</label>
                  <input required type="password" minLength={6} value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Confirm New Password</label>
                  <input required type="password" minLength={6} value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Update Password</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
