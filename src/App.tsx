import { useState } from 'react';
import {
  INITIAL_CART,
  INITIAL_CATEGORIES,
  INITIAL_CLIENTS,
  INITIAL_DESIGNS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_WISHLIST,
  INITIAL_WORK_ORDERS,
} from './data/seedData';
import {
  CartItemRecord,
  CategoryRecord,
  ClientRecord,
  CustomerOrderRecord,
  DesignRecord,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  ProductRecord,
  WishlistItemRecord,
  WorkOrderRecord,
} from './types/tracker';
import { AuthViews, PortalRoute } from './components/AuthViews';
import { AdminPortal } from './components/AdminPortal';
import { ClientPortal } from './components/ClientPortal';
import { LandingPage } from './components/LandingPage';

type SessionState =
  | { role: 'NONE'; route: PortalRoute }
  | { role: 'ADMIN'; adminName: string }
  | { role: 'CLIENT'; clientId: number };

export default function App() {
  const [session, setSession] = useState<SessionState>({ role: 'NONE', route: 'landing' });

  // Single unified data store mirroring the MySQL database synchronization rules
  const [clients, setClients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [categories, setCategories] = useState<CategoryRecord[]>(INITIAL_CATEGORIES);
  const [designs, setDesigns] = useState<DesignRecord[]>(INITIAL_DESIGNS);
  const [products, setProducts] = useState<ProductRecord[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<CustomerOrderRecord[]>(INITIAL_ORDERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [workOrders, setWorkOrders] = useState<WorkOrderRecord[]>(INITIAL_WORK_ORDERS);
  const [cart, setCart] = useState<CartItemRecord[]>(INITIAL_CART);
  const [wishlist, setWishlist] = useState<WishlistItemRecord[]>(INITIAL_WISHLIST);

  const handleAdminLogin = (identifier: string, password: string): string | null => {
    const idNorm = identifier.trim().toLowerCase();
    if ((idNorm === 'admin@atelierhaven.com' || idNorm === 'admin') && password === 'Admin@123') {
      setSession({ role: 'ADMIN', adminName: 'Meera Kulkarni (Principal Director)' });
      return null;
    }
    return 'Invalid administrator credentials.';
  };

  const handleClientLogin = (email: string, password: string): string | null => {
    const match = clients.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.password === password && c.status === 'Active'
    );
    if (!match) return 'Invalid email or password, or account inactive.';
    setSession({ role: 'CLIENT', clientId: match.id });
    return null;
  };

  const handleClientRegister = (payload: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }): string | null => {
    if (clients.some((c) => c.email.toLowerCase() === payload.email.trim().toLowerCase())) {
      return 'An account with this email already exists.';
    }
    const nextId = Math.max(0, ...clients.map((c) => c.id)) + 1;
    const today = new Date().toISOString().slice(0, 10);
    setClients((prev) => [
      {
        id: nextId,
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.trim(),
        password: payload.password,
        address: payload.address.trim(),
        status: 'Active',
        createdAt: today,
      },
      ...prev,
    ]);
    return null;
  };

  if (session.role === 'ADMIN') {
    return (
      <AdminPortal
        adminName={session.adminName}
        clients={clients}
        categories={categories}
        designs={designs}
        products={products}
        orders={orders}
        workOrders={workOrders}
        payments={payments}
        onLogout={() => setSession({ role: 'NONE', route: 'admin-login' })}
        onAddClient={(c) => {
          if (clients.some((x) => x.email.toLowerCase() === c.email.toLowerCase())) {
            return 'A client with that email already exists.';
          }
          const nextId = Math.max(0, ...clients.map((x) => x.id)) + 1;
          setClients((prev) => [{ ...c, id: nextId, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
          return null;
        }}
        onUpdateClient={(updated) =>
          setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        }
        onDeleteClient={(id) => {
          if (orders.some((o) => o.clientId === id) || workOrders.some((w) => w.clientId === id)) {
            return 'Cannot delete client with existing orders or work orders. Set status to Inactive instead.';
          }
          setClients((prev) => prev.filter((c) => c.id !== id));
          return null;
        }}
        onAddCategory={(cat) => {
          const nextId = Math.max(0, ...categories.map((c) => c.id)) + 1;
          setCategories((prev) => [...prev, { ...cat, id: nextId }]);
        }}
        onUpdateCategory={(updated) =>
          setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        }
        onDeleteCategory={(id) => {
          if (designs.some((d) => d.categoryId === id) || products.some((p) => p.categoryId === id)) {
            return 'Cannot delete category assigned to designs or products.';
          }
          setCategories((prev) => prev.filter((c) => c.id !== id));
          return null;
        }}
        onAddDesign={(d) => {
          const nextId = Math.max(0, ...designs.map((x) => x.id)) + 1;
          setDesigns((prev) => [{ ...d, id: nextId, dateAdded: new Date().toISOString().slice(0, 10) }, ...prev]);
        }}
        onUpdateDesign={(updated) =>
          setDesigns((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
        }
        onDeleteDesign={(id) => setDesigns((prev) => prev.filter((d) => d.id !== id))}
        onAddProduct={(p) => {
          const nextId = Math.max(0, ...products.map((x) => x.id)) + 1;
          setProducts((prev) => [{ ...p, id: nextId }, ...prev]);
        }}
        onUpdateProduct={(updated) =>
          setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        }
        onDeleteProduct={(id) => setProducts((prev) => prev.filter((p) => p.id !== id))}
        onUpdateOrder={(orderId, orderStatus: OrderStatus, paymentStatus: PaymentStatus) => {
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, orderStatus, paymentStatus } : o))
          );
          setPayments((prev) =>
            prev.map((p) => (p.orderId === orderId ? { ...p, paymentStatus } : p))
          );
        }}
        onAddWorkOrder={(wo, initialNote) => {
          const nextId = Math.max(0, ...workOrders.map((w) => w.id)) + 1;
          const code = `WO-2026-0${15 + nextId}`;
          const today = new Date().toISOString().slice(0, 10);
          setWorkOrders((prev) => [
            {
              ...wo,
              id: nextId,
              workOrderCode: code,
              updates: initialNote.trim()
                ? [
                    {
                      id: Date.now(),
                      progressPercentage: wo.progressPercentage,
                      statusSnapshot: wo.workStatus,
                      clientVisibleNote: initialNote.trim(),
                      updatedBy: session.adminName,
                      createdAt: today,
                    },
                  ]
                : [],
            },
            ...prev,
          ]);
        }}
        onUpdateWorkOrder={(updated, newNote) => {
          const today = new Date().toISOString().slice(0, 10);
          setWorkOrders((prev) =>
            prev.map((w) => {
              if (w.id !== updated.id) return w;
              const nextUpdates = newNote.trim()
                ? [
                    {
                      id: Date.now(),
                      progressPercentage: updated.progressPercentage,
                      statusSnapshot: updated.workStatus,
                      clientVisibleNote: newNote.trim(),
                      updatedBy: session.adminName,
                      createdAt: today,
                    },
                    ...w.updates,
                  ]
                : w.updates;
              return { ...updated, updates: nextUpdates };
            })
          );
        }}
        onDeleteWorkOrder={(id) => setWorkOrders((prev) => prev.filter((w) => w.id !== id))}
        onUpdatePayment={(paymentId, status, ref, notes) => {
          setPayments((prev) =>
            prev.map((p) => (p.id === paymentId ? { ...p, paymentStatus: status, transactionRef: ref, notes } : p))
          );
          const target = payments.find((p) => p.id === paymentId);
          if (target && (status === 'Pending' || status === 'Paid' || status === 'Refunded')) {
            setOrders((prev) =>
              prev.map((o) => (o.id === target.orderId ? { ...o, paymentStatus: status } : o))
            );
          }
        }}
      />
    );
  }

  if (session.role === 'CLIENT') {
    const activeClient = clients.find((c) => c.id === session.clientId);
    if (!activeClient) {
      setSession({ role: 'NONE', route: 'client-login' });
      return null;
    }

    const clientCart = cart.filter((c) => c.clientId === activeClient.id);
    const clientWishlist = wishlist.filter((w) => w.clientId === activeClient.id);
    const clientOrders = orders.filter((o) => o.clientId === activeClient.id);
    const clientWorkOrders = workOrders
      .filter((w) => w.clientId === activeClient.id)
      .map((w) => ({ ...w, internalNotes: '' })); // Strip admin internal notes

    return (
      <ClientPortal
        client={activeClient}
        categories={categories}
        designs={designs}
        products={products}
        cart={clientCart}
        wishlist={clientWishlist}
        orders={clientOrders}
        workOrders={clientWorkOrders}
        onLogout={() => setSession({ role: 'NONE', route: 'client-login' })}
        onAddToCart={(itemType, itemId) => {
          setCart((prev) => {
            const existing = prev.find(
              (c) => c.clientId === activeClient.id && c.itemType === itemType && c.itemId === itemId
            );
            if (existing) {
              return prev.map((c) => (c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c));
            }
            const nextId = Math.max(0, ...prev.map((c) => c.id)) + 1;
            return [...prev, { id: nextId, clientId: activeClient.id, itemType, itemId, quantity: 1 }];
          });
        }}
        onUpdateCartQty={(cartId, qty) => {
          if (qty <= 0) {
            setCart((prev) => prev.filter((c) => c.id !== cartId));
          } else {
            setCart((prev) => prev.map((c) => (c.id === cartId ? { ...c, quantity: qty } : c)));
          }
        }}
        onRemoveCart={(cartId) => setCart((prev) => prev.filter((c) => c.id !== cartId))}
        onAddToWishlist={(itemType, itemId) => {
          setWishlist((prev) => {
            if (prev.some((w) => w.clientId === activeClient.id && w.itemType === itemType && w.itemId === itemId)) {
              return prev;
            }
            const nextId = Math.max(0, ...prev.map((w) => w.id)) + 1;
            return [...prev, { id: nextId, clientId: activeClient.id, itemType, itemId }];
          });
        }}
        onRemoveWishlist={(wishId) => setWishlist((prev) => prev.filter((w) => w.id !== wishId))}
        onMoveWishlistToCart={(wishId) => {
          const item = wishlist.find((w) => w.id === wishId && w.clientId === activeClient.id);
          if (!item) return;
          setCart((prev) => {
            const existing = prev.find(
              (c) => c.clientId === activeClient.id && c.itemType === item.itemType && c.itemId === item.itemId
            );
            if (existing) {
              return prev.map((c) => (c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c));
            }
            const nextId = Math.max(0, ...prev.map((c) => c.id)) + 1;
            return [...prev, { id: nextId, clientId: activeClient.id, itemType: item.itemType, itemId: item.itemId, quantity: 1 }];
          });
          setWishlist((prev) => prev.filter((w) => w.id !== wishId));
        }}
        onPlaceOrder={({ deliveryAddress, contactPhone, paymentMethod, notes }) => {
          if (clientCart.length === 0) return { error: 'Your cart is empty.' };
          const items = clientCart.map((ci) => {
            if (ci.itemType === 'DESIGN') {
              const d = designs.find((x) => x.id === ci.itemId)!;
              return { itemType: 'DESIGN' as const, itemId: d.id, itemName: d.name, quantity: ci.quantity, unitPrice: d.price, lineTotal: d.price * ci.quantity };
            }
            const p = products.find((x) => x.id === ci.itemId)!;
            return { itemType: 'PRODUCT' as const, itemId: p.id, itemName: p.name, quantity: ci.quantity, unitPrice: p.price, lineTotal: p.price * ci.quantity };
          });

          for (const it of items) {
            if (it.itemType === 'PRODUCT') {
              const prod = products.find((p) => p.id === it.itemId);
              if (!prod || !prod.available || prod.stockQuantity < it.quantity) {
                return { error: `Insufficient stock for ${it.itemName}.` };
              }
            }
          }

          setProducts((prev) =>
            prev.map((p) => {
              const ordered = items.find((i) => i.itemType === 'PRODUCT' && i.itemId === p.id);
              return ordered ? { ...p, stockQuantity: p.stockQuantity - ordered.quantity } : p;
            })
          );

          const totalAmount = items.reduce((sum, x) => sum + x.lineTotal, 0);
          const nextOrderId = Math.max(0, ...orders.map((o) => o.id)) + 1;
          const orderNumber = `ORD-2026-${1000 + nextOrderId}`;
          const today = new Date().toISOString().slice(0, 10);

          setOrders((prev) => [
            {
              id: nextOrderId,
              orderNumber,
              clientId: activeClient.id,
              orderDate: today,
              totalAmount,
              deliveryAddress,
              contactPhone,
              paymentMethod,
              paymentStatus: 'Pending',
              orderStatus: 'Pending',
              notes,
              items,
            },
            ...prev,
          ]);

          setPayments((prev) => [
            {
              id: Math.max(0, ...prev.map((p) => p.id)) + 1,
              orderId: nextOrderId,
              orderNumber,
              clientId: activeClient.id,
              amount: totalAmount,
              paymentMethod,
              paymentStatus: 'Pending',
              transactionRef: `INV-${orderNumber}`,
              paymentDate: today,
              notes: 'Awaiting payment settlement',
            },
            ...prev,
          ]);

          setCart((prev) => prev.filter((c) => c.clientId !== activeClient.id));
          return { orderNumber };
        }}
        onUpdateProfile={(fullName, phone, address) =>
          setClients((prev) =>
            prev.map((c) => (c.id === activeClient.id ? { ...c, fullName, phone, address } : c))
          )
        }
        onChangePassword={(cur, next) => {
          if (activeClient.password !== cur) return 'Current password is incorrect.';
          setClients((prev) =>
            prev.map((c) => (c.id === activeClient.id ? { ...c, password: next } : c))
          );
          return null;
        }}
      />
    );
  }

  if (session.route === 'landing') {
    return (
      <LandingPage
        categories={categories}
        designs={designs}
        products={products}
        onNavigateAuth={(route) => setSession({ role: 'NONE', route })}
      />
    );
  }

  return (
    <AuthViews
      route={session.route}
      onNavigate={(route) => setSession({ role: 'NONE', route })}
      onAdminLogin={handleAdminLogin}
      onClientLogin={handleClientLogin}
      onClientRegister={handleClientRegister}
    />
  );
}
