import { useState, FormEvent, ChangeEvent } from 'react';
import {
  LayoutDashboard,
  Users,
  Layers,
  Tag,
  Package,
  ClipboardList,
  Hammer,
  CreditCard,
  LogOut,
  Search,
  Plus,
  Trash2,
  Pencil,
} from 'lucide-react';
import {
  CategoryRecord,
  ClientRecord,
  CustomerOrderRecord,
  DesignRecord,
  OrderStatus,
  PaymentRecord,
  PaymentStatus,
  ProductRecord,
  WorkOrderRecord,
  WorkStatus,
} from '../types/tracker';
import { IMG_CHAIR, IMG_LIVING } from '../data/seedData';
import { formatINR } from '../utils/currency';
import { MediaFrame } from './MediaFrame';

export type AdminSection =
  | 'dashboard'
  | 'clients'
  | 'designs'
  | 'categories'
  | 'products'
  | 'orders'
  | 'work-orders'
  | 'payments';

interface AdminPortalProps {
  adminName: string;
  clients: ClientRecord[];
  categories: CategoryRecord[];
  designs: DesignRecord[];
  products: ProductRecord[];
  orders: CustomerOrderRecord[];
  workOrders: WorkOrderRecord[];
  payments: PaymentRecord[];
  onLogout: () => void;
  onAddClient: (c: Omit<ClientRecord, 'id' | 'createdAt'>) => string | null;
  onUpdateClient: (c: ClientRecord) => void;
  onDeleteClient: (id: number) => string | null;
  onAddCategory: (c: Omit<CategoryRecord, 'id'>) => void;
  onUpdateCategory: (c: CategoryRecord) => void;
  onDeleteCategory: (id: number) => string | null;
  onAddDesign: (d: Omit<DesignRecord, 'id' | 'dateAdded'>) => void;
  onUpdateDesign: (d: DesignRecord) => void;
  onDeleteDesign: (id: number) => void;
  onAddProduct: (p: Omit<ProductRecord, 'id'>) => void;
  onUpdateProduct: (p: ProductRecord) => void;
  onDeleteProduct: (id: number) => void;
  onUpdateOrder: (orderId: number, orderStatus: OrderStatus, paymentStatus: PaymentStatus) => void;
  onAddWorkOrder: (wo: Omit<WorkOrderRecord, 'id' | 'workOrderCode' | 'updates'>, initialNote: string) => void;
  onUpdateWorkOrder: (wo: WorkOrderRecord, newNote: string) => void;
  onDeleteWorkOrder: (id: number) => void;
  onUpdatePayment: (paymentId: number, status: PaymentRecord['paymentStatus'], ref: string, notes: string) => void;
}

export function AdminPortal(props: AdminPortalProps) {
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [flash, setFlash] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Client Management state
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [showAddClient, setShowAddClient] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [newClient, setNewClient] = useState({ fullName: '', email: '', phone: '', password: '', address: '' });

  // Category state
  const [newCategory, setNewCategory] = useState({ name: '', description: '', active: true });
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);

  // Design state
  const [showAddDesign, setShowAddDesign] = useState(false);
  const [editingDesign, setEditingDesign] = useState<DesignRecord | null>(null);
  const [newDesign, setNewDesign] = useState({
    categoryId: props.categories[0]?.id ?? 1,
    name: '',
    description: '',
    imageUrl: IMG_LIVING,
    price: 450000,
    available: true,
  });

  // Product state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null);
  const [newProduct, setNewProduct] = useState({
    categoryId: props.categories[0]?.id ?? 1,
    name: '',
    description: '',
    imageUrl: IMG_CHAIR,
    price: 72000,
    stockQuantity: 10,
    available: true,
  });

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');

  // Work Order form state
  const [showAddWO, setShowAddWO] = useState(false);
  const [newWO, setNewWO] = useState({
    clientId: props.clients[0]?.id ?? 1,
    orderId: '' as string,
    projectName: '',
    projectDescription: '',
    assignedMember: '',
    startDate: '2026-12-18',
    expectedCompletionDate: '2027-01-25',
    workStatus: 'Not Started' as WorkStatus,
    progressPercentage: 0,
    internalNotes: '',
    initialNote: '',
  });
  const [woDraftNotes, setWoDraftNotes] = useState<Record<number, string>>({});

  const notify = (type: 'ok' | 'err', text: string) => setFlash({ type, text });

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>, onUrl: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('err', 'Only JPG, PNG, and WEBP image files are permitted.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Computed metrics
  const totalRevenue = props.orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = props.orders.filter((o) => o.orderStatus === 'Pending').length;
  const completedOrders = props.orders.filter((o) => o.orderStatus === 'Delivered').length;
  const activeWorkOrders = props.workOrders.filter((w) => w.workStatus !== 'Completed').length;

  const statusBreakdown: Record<OrderStatus, number> = {
    Pending: 0,
    Confirmed: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  props.orders.forEach((o) => {
    statusBreakdown[o.orderStatus] += 1;
  });

  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'designs', label: 'Designs', icon: Layers },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'work-orders', label: 'Work Orders', icon: Hammer },
    { id: 'payments', label: 'Payments', icon: CreditCard },
  ];

  const getCategoryName = (catId: number) =>
    props.categories.find((c) => c.id === catId)?.name ?? 'Uncategorized';
  const getClientName = (clientId: number) =>
    props.clients.find((c) => c.id === clientId)?.fullName ?? `Client #${clientId}`;

  const filteredClients = props.clients.filter((c) => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const filteredOrders = props.orders.filter((o) => {
    if (orderStatusFilter !== 'ALL' && o.orderStatus !== orderStatusFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      getClientName(o.clientId).toLowerCase().includes(q)
    );
  });

  const selectedClient = props.clients.find((c) => c.id === selectedClientId) ?? null;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAF8F4]">
      <aside className="w-full md:w-64 shrink-0 bg-[#1E1D1B] text-[#FAF8F4] flex flex-col justify-between p-5 border-r border-[#2E2B27]">
        <div>
          <div className="pb-5 mb-5 border-b border-[#34302B] px-2">
            <div className="font-display text-2xl font-bold tracking-tight">Atelier Haven</div>
            <div className="text-xs text-[#A89F91] mt-0.5">Admin Studio Console</div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setFlash(null);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2E2A24] text-[#D4B47B]'
                      : 'text-[#E5DFD5] hover:bg-[#2C2925]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-6 border-t border-[#34302B] space-y-2">
          <div className="px-3 text-xs text-[#CFC7BA] truncate">{props.adminName}</div>
          <button
            type="button"
            onClick={props.onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#FCA5A5] hover:bg-[#2C2925] transition-colors cursor-pointer whitespace-nowrap"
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

        {/* 1. DASHBOARD */}
        {section === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold text-[#1E1D1B]">Studio Overview</h1>
                <p className="text-sm text-[#5C5852] mt-1">
                  Unified operational metrics synchronized across Admin and Client portals.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSection('work-orders');
                  setShowAddWO(true);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                Create Work Order
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Clients', val: props.clients.length },
                { label: 'Total Designs', val: props.designs.length },
                { label: 'Total Products', val: props.products.length },
                { label: 'Total Orders', val: props.orders.length },
                { label: 'Pending Orders', val: pendingOrders },
                { label: 'Completed Orders', val: completedOrders },
                { label: 'Active Work Orders', val: activeWorkOrders },
                { label: 'Total Revenue', val: formatINR(totalRevenue) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#DFD6C7] rounded-xl p-5">
                  <div className="text-xs text-[#5C5852]">{kpi.label}</div>
                  <div className="font-mono-tabular text-2xl font-semibold text-[#1E1D1B] mt-2">{kpi.val}</div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
              <h2 className="font-display text-2xl font-semibold mb-4">Order Status Overview</h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                {(Object.keys(statusBreakdown) as OrderStatus[]).map((st) => (
                  <div key={st} className="border-r last:border-r-0 border-[#EFE9DF] pr-3">
                    <div className="text-xs text-[#5C5852]">{st}</div>
                    <div className="font-mono-tabular text-xl font-semibold mt-1">{statusBreakdown[st]}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
                <h2 className="font-display text-2xl font-semibold mb-4">Recent Client Registrations</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="pb-2.5">Client</th>
                      <th className="pb-2.5">Email</th>
                      <th className="pb-2.5 text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.clients.slice(0, 5).map((c) => (
                      <tr key={c.id} className="border-b border-[#F2ECE3] last:border-b-0">
                        <td className="py-3 font-medium">{c.fullName}</td>
                        <td className="py-3 text-[#5C5852]">{c.email}</td>
                        <td className="py-3 text-right font-mono-tabular text-xs">{c.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
                <h2 className="font-display text-2xl font-semibold mb-4">Recent Orders</h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="pb-2.5">Order #</th>
                      <th className="pb-2.5">Client</th>
                      <th className="pb-2.5">Status</th>
                      <th className="pb-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.orders.slice(0, 5).map((o) => (
                      <tr key={o.id} className="border-b border-[#F2ECE3] last:border-b-0">
                        <td className="py-3 font-mono-tabular text-xs">{o.orderNumber}</td>
                        <td className="py-3">{getClientName(o.clientId)}</td>
                        <td className="py-3 font-medium">{o.orderStatus}</td>
                        <td className="py-3 text-right font-mono-tabular">{formatINR(o.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
              <h2 className="font-display text-2xl font-semibold mb-4">Recent Work Orders</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                    <th className="pb-2.5">Code</th>
                    <th className="pb-2.5">Project</th>
                    <th className="pb-2.5">Client</th>
                    <th className="pb-2.5">Assigned</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {props.workOrders.slice(0, 5).map((wo) => (
                    <tr key={wo.id} className="border-b border-[#F2ECE3] last:border-b-0">
                      <td className="py-3 font-mono-tabular text-xs">{wo.workOrderCode}</td>
                      <td className="py-3 font-medium">{wo.projectName}</td>
                      <td className="py-3">{getClientName(wo.clientId)}</td>
                      <td className="py-3 text-[#5C5852]">{wo.assignedMember}</td>
                      <td className="py-3">{wo.workStatus}</td>
                      <td className="py-3 text-right font-mono-tabular">{wo.progressPercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. CLIENTS */}
        {section === 'clients' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold">Client Management</h1>
                <p className="text-sm text-[#5C5852] mt-1">
                  Every client registration appears here automatically with full contact and order dossier.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddClient((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Client
              </button>
            </div>

            {showAddClient && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  const err = props.onAddClient({ ...newClient, status: 'Active' });
                  if (err) notify('err', err);
                  else {
                    notify('ok', 'Client added.');
                    setNewClient({ fullName: '', email: '', phone: '', password: '', address: '' });
                    setShowAddClient(false);
                  }
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Add Client Account</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required placeholder="Full Name" value={newClient.fullName} onChange={(e) => setNewClient({ ...newClient, fullName: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="email" placeholder="Email" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required placeholder="Phone" value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="password" minLength={6} placeholder="Password (min 6 chars)" value={newClient.password} onChange={(e) => setNewClient({ ...newClient, password: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <textarea required rows={2} placeholder="Project / Delivery Address" value={newClient.address} onChange={(e) => setNewClient({ ...newClient, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">
                  Save Client
                </button>
              </form>
            )}

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 max-w-sm border border-[#DFD6C7] rounded-lg px-3 py-2">
                <Search className="w-4 h-4 text-[#5C5852]" />
                <input
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Search clients by name, email, phone..."
                  className="w-full text-sm focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="py-3 pr-3">ID</th>
                      <th className="py-3 pr-3">Client</th>
                      <th className="py-3 pr-3">Contact</th>
                      <th className="py-3 pr-3">Address</th>
                      <th className="py-3 pr-3">Registered</th>
                      <th className="py-3 pr-3">Orders</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClients.map((c) => {
                      const cOrders = props.orders.filter((o) => o.clientId === c.id);
                      return (
                        <tr key={c.id} className="border-b border-[#F2ECE3]">
                          <td className="py-3.5 pr-3 font-mono-tabular text-xs">#{c.id}</td>
                          <td className="py-3.5 pr-3">
                            <div className="font-semibold">{c.fullName}</div>
                            <div className="text-xs text-[#5C5852]">{c.status}</div>
                          </td>
                          <td className="py-3.5 pr-3">
                            <div>{c.email}</div>
                            <div className="font-mono-tabular text-xs text-[#5C5852]">{c.phone}</div>
                          </td>
                          <td className="py-3.5 pr-3 max-w-xs text-[#5C5852]">{c.address}</td>
                          <td className="py-3.5 pr-3 font-mono-tabular text-xs">{c.createdAt}</td>
                          <td className="py-3.5 pr-3 font-mono-tabular">{cOrders.length}</td>
                          <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedClientId(c.id)}
                              className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingClient(c)}
                              className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs font-medium hover:bg-[#EFE9DF] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const err = props.onDeleteClient(c.id);
                                if (err) notify('err', err);
                                else notify('ok', 'Client removed.');
                              }}
                              className="px-2.5 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs font-medium cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {editingClient && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onUpdateClient(editingClient);
                  setEditingClient(null);
                  notify('ok', 'Client updated.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Edit Client: {editingClient.fullName}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required value={editingClient.fullName} onChange={(e) => setEditingClient({ ...editingClient, fullName: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="email" value={editingClient.email} onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required value={editingClient.phone} onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <select value={editingClient.status} onChange={(e) => setEditingClient({ ...editingClient, status: e.target.value as 'Active' | 'Inactive' })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <textarea required rows={2} value={editingClient.address} onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save Changes</button>
                  <button type="button" onClick={() => setEditingClient(null)} className="px-4 py-2 rounded-lg border border-[#DFD6C7] text-sm cursor-pointer">Cancel</button>
                </div>
              </form>
            )}

            {selectedClient && (
              <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-display text-2xl font-semibold">Client Dossier: {selectedClient.fullName}</h2>
                    <p className="text-sm text-[#5C5852]">{selectedClient.email} · {selectedClient.phone} · {selectedClient.address}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedClientId(null)} className="text-xs underline cursor-pointer">Close</button>
                </div>
                <h3 className="font-semibold text-sm">Order History</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="py-2">Order #</th><th className="py-2">Date</th><th className="py-2">Status</th><th className="py-2">Payment</th><th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.orders.filter((o) => o.clientId === selectedClient.id).map((o) => (
                      <tr key={o.id} className="border-b border-[#F2ECE3]">
                        <td className="py-2.5 font-mono-tabular text-xs">{o.orderNumber}</td>
                        <td className="py-2.5 font-mono-tabular text-xs">{o.orderDate}</td>
                        <td className="py-2.5">{o.orderStatus}</td>
                        <td className="py-2.5">{o.paymentStatus}</td>
                        <td className="py-2.5 text-right font-mono-tabular">{formatINR(o.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. DESIGNS */}
        {section === 'designs' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold">Interior Designs</h1>
                <p className="text-sm text-[#5C5852] mt-1">
                  Updates made here reflect immediately in the Client Explore Designs catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDesign((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Design
              </button>
            </div>

            {showAddDesign && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onAddDesign(newDesign);
                  setNewDesign({ categoryId: props.categories[0]?.id ?? 1, name: '', description: '', imageUrl: IMG_LIVING, price: 450000, available: true });
                  setShowAddDesign(false);
                  notify('ok', 'Interior design published and synchronized with Client Portal.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Publish Interior Design</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required placeholder="Design Name" value={newDesign.name} onChange={(e) => setNewDesign({ ...newDesign, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <select value={newDesign.categoryId} onChange={(e) => setNewDesign({ ...newDesign, categoryId: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    {props.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                  <input required type="number" min={0} step="0.01" placeholder="Price (₹)" value={newDesign.price} onChange={(e) => setNewDesign({ ...newDesign, price: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => handleImageFile(e, (url) => setNewDesign({ ...newDesign, imageUrl: url }))} className="px-3 py-1.5 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <textarea required rows={3} placeholder="Architectural description..." value={newDesign.description} onChange={(e) => setNewDesign({ ...newDesign, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={newDesign.available} onChange={(e) => setNewDesign({ ...newDesign, available: e.target.checked })} />
                  Available for Client Purchase
                </label>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save Design</button>
              </form>
            )}

            {editingDesign && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onUpdateDesign(editingDesign);
                  setEditingDesign(null);
                  notify('ok', 'Design updated across Client catalog.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Edit Design: {editingDesign.name}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required value={editingDesign.name} onChange={(e) => setEditingDesign({ ...editingDesign, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <select value={editingDesign.categoryId} onChange={(e) => setEditingDesign({ ...editingDesign, categoryId: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    {props.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                  <input required type="number" min={0} step="0.01" value={editingDesign.price} onChange={(e) => setEditingDesign({ ...editingDesign, price: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => handleImageFile(e, (url) => setEditingDesign({ ...editingDesign, imageUrl: url }))} className="px-3 py-1.5 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <textarea required rows={2} value={editingDesign.description} onChange={(e) => setEditingDesign({ ...editingDesign, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editingDesign.available} onChange={(e) => setEditingDesign({ ...editingDesign, available: e.target.checked })} />
                  Available for Clients
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Update Design</button>
                  <button type="button" onClick={() => setEditingDesign(null)} className="px-4 py-2 rounded-lg border border-[#DFD6C7] text-sm cursor-pointer">Cancel</button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                    <th className="py-3 pr-3">Design</th>
                    <th className="py-3 pr-3">Category</th>
                    <th className="py-3 pr-3">Price</th>
                    <th className="py-3 pr-3">Availability</th>
                    <th className="py-3 pr-3">Added</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {props.designs.map((d) => (
                    <tr key={d.id} className="border-b border-[#F2ECE3]">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <MediaFrame src={d.imageUrl} alt={d.name} className="w-16 h-12 rounded object-cover shrink-0" />
                          <div>
                            <div className="font-semibold">{d.name}</div>
                            <div className="text-xs text-[#5C5852] line-clamp-1 max-w-md">{d.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3">{getCategoryName(d.categoryId)}</td>
                      <td className="py-3 pr-3 font-mono-tabular">{formatINR(d.price)}</td>
                      <td className="py-3 pr-3">{d.available ? 'Available' : 'Disabled'}</td>
                      <td className="py-3 pr-3 font-mono-tabular text-xs">{d.dateAdded}</td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        <button type="button" onClick={() => setEditingDesign(d)} className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs cursor-pointer"><Pencil className="w-3.5 h-3.5 inline mr-1" />Edit</button>
                        <button type="button" onClick={() => { props.onDeleteDesign(d.id); notify('ok', 'Design deleted.'); }} className="px-2.5 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs cursor-pointer"><Trash2 className="w-3.5 h-3.5 inline mr-1" />Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. CATEGORIES */}
        {section === 'categories' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Category Management</h1>
              <p className="text-sm text-[#5C5852] mt-1">Manage room &amp; architectural style categories.</p>
            </div>

            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                props.onAddCategory(newCategory);
                setNewCategory({ name: '', description: '', active: true });
                notify('ok', 'Category added.');
              }}
              className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold">Add Category</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input required placeholder="Category Name (e.g. Dining Room)" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <input placeholder="Description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer">Create Category</button>
            </form>

            {editingCategory && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onUpdateCategory(editingCategory);
                  setEditingCategory(null);
                  notify('ok', 'Category updated.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Update Category</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required value={editingCategory.name} onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input value={editingCategory.description} onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save</button>
                  <button type="button" onClick={() => setEditingCategory(null)} className="px-4 py-2 rounded-lg border border-[#DFD6C7] text-sm cursor-pointer">Cancel</button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                    <th className="py-3">Name</th><th className="py-3">Description</th><th className="py-3">Status</th><th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {props.categories.map((cat) => (
                    <tr key={cat.id} className="border-b border-[#F2ECE3]">
                      <td className="py-3 font-semibold">{cat.name}</td>
                      <td className="py-3 text-[#5C5852]">{cat.description}</td>
                      <td className="py-3">{cat.active ? 'Active' : 'Inactive'}</td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        <button type="button" onClick={() => setEditingCategory(cat)} className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs cursor-pointer">Edit</button>
                        <button
                          type="button"
                          onClick={() => {
                            const err = props.onDeleteCategory(cat.id);
                            if (err) notify('err', err);
                            else notify('ok', 'Category deleted.');
                          }}
                          className="px-2.5 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. PRODUCTS */}
        {section === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold">Product Inventory</h1>
                <p className="text-sm text-[#5C5852] mt-1">Manage furnishings, lighting, stock counts, and pricing.</p>
              </div>
              <button type="button" onClick={() => setShowAddProduct((v) => !v)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onAddProduct(newProduct);
                  setNewProduct({ categoryId: props.categories[0]?.id ?? 1, name: '', description: '', imageUrl: IMG_CHAIR, price: 72000, stockQuantity: 10, available: true });
                  setShowAddProduct(false);
                  notify('ok', 'Product added to Client Storefront.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Add New Product</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <select value={newProduct.categoryId} onChange={(e) => setNewProduct({ ...newProduct, categoryId: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    {props.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                  <input required type="number" min={0} step="0.01" placeholder="Price (₹)" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="number" min={0} placeholder="Stock Quantity" value={newProduct.stockQuantity} onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => handleImageFile(e, (url) => setNewProduct({ ...newProduct, imageUrl: url }))} className="px-3 py-1.5 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <textarea required rows={2} placeholder="Description..." value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save Product</button>
              </form>
            )}

            {editingProduct && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onUpdateProduct(editingProduct);
                  setEditingProduct(null);
                  notify('ok', 'Product updated.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Edit Product: {editingProduct.name}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input required value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <select value={editingProduct.categoryId} onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    {props.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                  <input required type="number" min={0} step="0.01" value={editingProduct.price} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="number" min={0} value={editingProduct.stockQuantity} onChange={(e) => setEditingProduct({ ...editingProduct, stockQuantity: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editingProduct.available} onChange={(e) => setEditingProduct({ ...editingProduct, available: e.target.checked })} />
                  Active in Storefront
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save Changes</button>
                  <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 rounded-lg border border-[#DFD6C7] text-sm cursor-pointer">Cancel</button>
                </div>
              </form>
            )}

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                    <th className="py-3 pr-3">Product</th><th className="py-3 pr-3">Category</th><th className="py-3 pr-3">Price</th><th className="py-3 pr-3">Stock</th><th className="py-3 pr-3">Status</th><th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {props.products.map((p) => (
                    <tr key={p.id} className="border-b border-[#F2ECE3]">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <MediaFrame src={p.imageUrl} alt={p.name} className="w-16 h-12 rounded object-cover shrink-0" />
                          <div>
                            <div className="font-semibold">{p.name}</div>
                            <div className="text-xs text-[#5C5852] line-clamp-1 max-w-md">{p.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3">{getCategoryName(p.categoryId)}</td>
                      <td className="py-3 pr-3 font-mono-tabular">{formatINR(p.price)}</td>
                      <td className="py-3 pr-3 font-mono-tabular">{p.stockQuantity}</td>
                      <td className="py-3 pr-3">{p.available ? 'Active' : 'Disabled'}</td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        <button type="button" onClick={() => setEditingProduct(p)} className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs cursor-pointer">Edit</button>
                        <button type="button" onClick={() => { props.onDeleteProduct(p.id); notify('ok', 'Product deleted.'); }} className="px-2.5 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs cursor-pointer">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. ORDERS */}
        {section === 'orders' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Order Management</h1>
              <p className="text-sm text-[#5C5852] mt-1">Status updates immediately sync to the client's My Orders view.</p>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap gap-3">
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order # or client..."
                  className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm max-w-xs w-full"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                >
                  <option value="ALL">All Statuses</option>
                  {(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                      <th className="py-3 pr-3">Order #</th>
                      <th className="py-3 pr-3">Client</th>
                      <th className="py-3 pr-3">Items</th>
                      <th className="py-3 pr-3">Total</th>
                      <th className="py-3 pr-3">Order Status</th>
                      <th className="py-3 pr-3">Payment</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="border-b border-[#F2ECE3]">
                        <td className="py-3.5 pr-3">
                          <div className="font-mono-tabular font-semibold">{o.orderNumber}</div>
                          <div className="font-mono-tabular text-xs text-[#5C5852]">{o.orderDate}</div>
                        </td>
                        <td className="py-3.5 pr-3">
                          <div className="font-medium">{getClientName(o.clientId)}</div>
                          <div className="text-xs text-[#5C5852]">{o.contactPhone}</div>
                        </td>
                        <td className="py-3.5 pr-3">
                          {o.items.map((it, idx) => (
                            <div key={idx} className="text-xs">
                              {it.quantity} × {it.itemName}
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 pr-3 font-mono-tabular font-semibold">{formatINR(o.totalAmount)}</td>
                        <td className="py-3.5 pr-3">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => {
                              props.onUpdateOrder(o.id, e.target.value as OrderStatus, o.paymentStatus);
                              notify('ok', `Order ${o.orderNumber} status updated.`);
                            }}
                            className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs"
                          >
                            {(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 pr-3">
                          <select
                            value={o.paymentStatus}
                            onChange={(e) => {
                              props.onUpdateOrder(o.id, o.orderStatus, e.target.value as PaymentStatus);
                              notify('ok', `Payment status updated for ${o.orderNumber}.`);
                            }}
                            className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs"
                          >
                            {(['Pending', 'Paid', 'Refunded'] as PaymentStatus[]).map((ps) => (
                              <option key={ps} value={ps}>{ps}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 text-right">
                          {o.orderStatus !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => {
                                props.onUpdateOrder(o.id, 'Cancelled', 'Refunded');
                                notify('ok', `Order ${o.orderNumber} cancelled.`);
                              }}
                              className="px-2.5 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 7. WORK ORDERS */}
        {section === 'work-orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DFD6C7]">
              <div>
                <h1 className="font-display text-4xl font-semibold">Work Orders</h1>
                <p className="text-sm text-[#5C5852] mt-1">
                  Assign studio teams and log milestone progress. Internal studio notes remain hidden from clients.
                </p>
              </div>
              <button type="button" onClick={() => setShowAddWO((v) => !v)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9E7B42] text-white text-sm font-medium cursor-pointer">
                <Plus className="w-4 h-4" /> Create Work Order
              </button>
            </div>

            {showAddWO && (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  props.onAddWorkOrder(
                    {
                      clientId: newWO.clientId,
                      orderId: newWO.orderId ? Number(newWO.orderId) : null,
                      projectName: newWO.projectName,
                      projectDescription: newWO.projectDescription,
                      assignedMember: newWO.assignedMember,
                      startDate: newWO.startDate,
                      expectedCompletionDate: newWO.expectedCompletionDate,
                      actualCompletionDate: '',
                      workStatus: newWO.workStatus,
                      progressPercentage: newWO.progressPercentage,
                      internalNotes: newWO.internalNotes,
                    },
                    newWO.initialNote
                  );
                  setShowAddWO(false);
                  setNewWO({ ...newWO, projectName: '', projectDescription: '', assignedMember: '', internalNotes: '', initialNote: '' });
                  notify('ok', 'Work order created and published to Client Project Tracker.');
                }}
                className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">Create Work Order</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <select value={newWO.clientId} onChange={(e) => setNewWO({ ...newWO, clientId: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    {props.clients.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}
                  </select>
                  <select value={newWO.orderId} onChange={(e) => setNewWO({ ...newWO, orderId: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm">
                    <option value="">Standalone Project</option>
                    {props.orders.map((o) => <option key={o.id} value={o.id}>{o.orderNumber} — {getClientName(o.clientId)}</option>)}
                  </select>
                  <input required placeholder="Project Name" value={newWO.projectName} onChange={(e) => setNewWO({ ...newWO, projectName: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required placeholder="Assigned Team / Member" value={newWO.assignedMember} onChange={(e) => setNewWO({ ...newWO, assignedMember: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="date" value={newWO.startDate} onChange={(e) => setNewWO({ ...newWO, startDate: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                  <input required type="date" value={newWO.expectedCompletionDate} onChange={(e) => setNewWO({ ...newWO, expectedCompletionDate: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                </div>
                <textarea required rows={2} placeholder="Project Scope Description" value={newWO.projectDescription} onChange={(e) => setNewWO({ ...newWO, projectDescription: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <input placeholder="Initial Client-Visible Milestone Update" value={newWO.initialNote} onChange={(e) => setNewWO({ ...newWO, initialNote: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <textarea rows={2} placeholder="Internal Studio Notes (Hidden from Client)" value={newWO.internalNotes} onChange={(e) => setNewWO({ ...newWO, internalNotes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer">Save Work Order</button>
              </form>
            )}

            {props.workOrders.map((wo) => (
              <div key={wo.id} className="bg-white border border-[#DFD6C7] rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <div className="font-mono-tabular text-xs text-[#5C5852]">
                      {wo.workOrderCode} · Client: {getClientName(wo.clientId)}
                    </div>
                    <h2 className="font-display text-2xl font-semibold mt-0.5">{wo.projectName}</h2>
                    <p className="text-sm text-[#5C5852] mt-1">{wo.projectDescription}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{wo.workStatus} · <span className="font-mono-tabular">{wo.progressPercentage}%</span></div>
                    <div className="text-xs text-[#5C5852] mt-0.5">{wo.assignedMember}</div>
                    <div className="font-mono-tabular text-xs text-[#5C5852] mt-0.5">{wo.startDate} → {wo.expectedCompletionDate}</div>
                  </div>
                </div>

                <div className="w-full h-2 rounded bg-[#EFE9DF] overflow-hidden">
                  <div className="h-full bg-[#9E7B42]" style={{ width: `${wo.progressPercentage}%` }} />
                </div>

                <div className="grid sm:grid-cols-3 gap-3 bg-[#FAF8F4] p-4 rounded-lg border border-[#EFE9DF]">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Work Status</label>
                    <select
                      value={wo.workStatus}
                      onChange={(e) => {
                        props.onUpdateWorkOrder({ ...wo, workStatus: e.target.value as WorkStatus }, '');
                        notify('ok', 'Work order status updated.');
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs bg-white"
                    >
                      {(['Not Started', 'In Progress', 'On Hold', 'Completed'] as WorkStatus[]).map((ws) => (
                        <option key={ws} value={ws}>{ws}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Progress (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={wo.progressPercentage}
                      onChange={(e) =>
                        props.onUpdateWorkOrder({ ...wo, progressPercentage: Math.max(0, Math.min(100, Number(e.target.value))) }, '')
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs bg-white font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Internal Studio Notes (Admin Only)</label>
                    <input
                      value={wo.internalNotes}
                      onChange={(e) => props.onUpdateWorkOrder({ ...wo, internalNotes: e.target.value }, '')}
                      className="w-full px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    placeholder="Post client-visible milestone update..."
                    value={woDraftNotes[wo.id] ?? ''}
                    onChange={(e) => setWoDraftNotes({ ...woDraftNotes, [wo.id]: e.target.value })}
                    className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const note = (woDraftNotes[wo.id] ?? '').trim();
                      if (!note) return;
                      props.onUpdateWorkOrder(wo, note);
                      setWoDraftNotes({ ...woDraftNotes, [wo.id]: '' });
                      notify('ok', 'Milestone update published to Client Project Tracker.');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1E1D1B] text-white text-sm font-medium cursor-pointer"
                  >
                    Publish Update
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      props.onDeleteWorkOrder(wo.id);
                      notify('ok', 'Work order deleted.');
                    }}
                    className="px-3 py-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-sm cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 8. PAYMENTS */}
        {section === 'payments' && (
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#DFD6C7]">
              <h1 className="font-display text-4xl font-semibold">Payments Ledger</h1>
              <p className="text-sm text-[#5C5852] mt-1">Manage Cash on Delivery and Pay Later settlement records.</p>
            </div>

            <div className="bg-white border border-[#DFD6C7] rounded-xl p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DFD6C7] text-left text-xs text-[#5C5852]">
                    <th className="py-3 pr-3">Order #</th>
                    <th className="py-3 pr-3">Client</th>
                    <th className="py-3 pr-3">Amount</th>
                    <th className="py-3 pr-3">Method</th>
                    <th className="py-3 pr-3">Ref #</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {props.payments.map((pay) => (
                    <tr key={pay.id} className="border-b border-[#F2ECE3]">
                      <td className="py-3.5 pr-3 font-mono-tabular text-xs">{pay.orderNumber}</td>
                      <td className="py-3.5 pr-3">{getClientName(pay.clientId)}</td>
                      <td className="py-3.5 pr-3 font-mono-tabular font-semibold">{formatINR(pay.amount)}</td>
                      <td className="py-3.5 pr-3">{pay.paymentMethod}</td>
                      <td className="py-3.5 pr-3 font-mono-tabular text-xs">{pay.transactionRef}</td>
                      <td className="py-3.5 pr-3">
                        <select
                          value={pay.paymentStatus}
                          onChange={(e) => {
                            props.onUpdatePayment(pay.id, e.target.value as PaymentRecord['paymentStatus'], pay.transactionRef, pay.notes);
                            notify('ok', `Payment status updated for ${pay.orderNumber}.`);
                          }}
                          className="px-2.5 py-1.5 rounded border border-[#DFD6C7] text-xs"
                        >
                          {(['Pending', 'Paid', 'Failed', 'Refunded'] as PaymentRecord['paymentStatus'][]).map((ps) => (
                            <option key={ps} value={ps}>{ps}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 text-xs text-[#5C5852]">{pay.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
