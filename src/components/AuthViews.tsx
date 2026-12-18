import { useState, FormEvent } from 'react';
import { IMG_BEDROOM, IMG_KITCHEN, IMG_LIVING } from '../data/seedData';
import { MediaFrame } from './MediaFrame';

export type PortalRoute = 'landing' | 'portal-select' | 'admin-login' | 'client-login' | 'client-register';

interface AuthViewsProps {
  route: PortalRoute;
  onNavigate: (route: PortalRoute) => void;
  onAdminLogin: (identifier: string, password: string) => string | null;
  onClientLogin: (email: string, password: string) => string | null;
  onClientRegister: (payload: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => string | null;
}

export function AuthViews({
  route,
  onNavigate,
  onAdminLogin,
  onClientLogin,
  onClientRegister,
}: AuthViewsProps) {
  const [adminIdentifier, setAdminIdentifier] = useState('admin@atelierhaven.com');
  const [adminPassword, setAdminPassword] = useState('Admin@123');
  const [clientEmail, setClientEmail] = useState('ananya.sharma@example.com');
  const [clientPassword, setClientPassword] = useState('Client@123');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const switchRoute = (next: PortalRoute) => {
    setError(null);
    setSuccess(null);
    onNavigate(next);
  };

  const handleAdminSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const err = onAdminLogin(adminIdentifier, adminPassword);
    if (err) setError(err);
  };

  const handleClientSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const err = onClientLogin(clientEmail, clientPassword);
    if (err) setError(err);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regPassword.length < 6 || regPassword !== regConfirm) {
      setError('Passwords must match and be at least 6 characters long.');
      return;
    }
    const err = onClientRegister({
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      address: regAddress,
      password: regPassword,
    });
    if (err) {
      setError(err);
    } else {
      setSuccess('Client account created and synchronized with Admin Clients. You can now sign in.');
      setClientEmail(regEmail);
      setClientPassword('');
      onNavigate('client-login');
    }
  };

  const visualSrc =
    route === 'admin-login' ? IMG_KITCHEN : route === 'client-register' ? IMG_BEDROOM : IMG_LIVING;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FAF8F4]">
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#1E1D1B] text-[#FAF8F4] overflow-hidden">
        <MediaFrame
          src={visualSrc}
          alt="Atelier Haven Interior Architecture"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 font-display text-3xl font-semibold tracking-tight">
          Atelier Haven
        </div>
        <div className="relative z-10 max-w-md space-y-4">
          <h1 className="font-display text-5xl leading-[1.08] font-semibold">
            {route === 'admin-login'
              ? 'Studio Administration'
              : route === 'client-register'
                ? 'Begin Your Residence'
                : 'Interior Design Order Tracker'}
          </h1>
          <p className="text-sm text-[#E5DFD5] leading-relaxed">
            {route === 'admin-login'
              ? 'Authorized studio directors only. Manage interior concepts, furnishings inventory, client accounts, orders, and field work orders.'
              : 'Explore curated room designs, order bespoke furnishings, and follow project milestones with unified studio synchronization.'}
          </p>
        </div>
        <div className="relative z-10 text-xs text-[#CFC7BA]">
          Real Estate &amp; Housing · Interactive Workspace Preview
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-[#DFD6C7] rounded-xl p-8">
          {route === 'portal-select' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1E1D1B]">Select Portal</h2>
                <p className="text-sm text-[#5C5852] mt-1">
                  Enter the dedicated Client storefront or Administrator studio console.
                </p>
              </div>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => switchRoute('client-login')}
                  className="w-full py-3 px-4 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Client Login (/client/login)
                </button>
                <button
                  type="button"
                  onClick={() => switchRoute('client-register')}
                  className="w-full py-3 px-4 rounded-lg border border-[#DFD6C7] hover:bg-[#EFE9DF] text-[#1E1D1B] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Client Registration (/client/register)
                </button>
                <div className="border-t border-[#EFE9DF] my-4" />
                <button
                  type="button"
                  onClick={() => switchRoute('admin-login')}
                  className="w-full py-3 px-4 rounded-lg bg-[#1E1D1B] hover:bg-[#33312E] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Administrator Login (/admin/login)
                </button>
              </div>
            </div>
          )}

          {route === 'admin-login' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1E1D1B]">Administrator Login</h2>
                <p className="text-sm text-[#5C5852] mt-1">Route: /admin/login · Authorized studio staff only</p>
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1E1D1B]">Admin Username or Email</label>
                <input
                  type="text"
                  required
                  value={adminIdentifier}
                  onChange={(e) => setAdminIdentifier(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DFD6C7] text-sm focus:outline-2 focus:outline-[#9E7B42]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1E1D1B]">Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DFD6C7] text-sm focus:outline-2 focus:outline-[#9E7B42]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#1E1D1B] hover:bg-[#33312E] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In to Admin Dashboard
              </button>
              <div className="flex items-center justify-between pt-2 text-xs text-[#5C5852]">
                <button type="button" onClick={() => switchRoute('client-login')} className="hover:underline cursor-pointer">
                  Switch to Client Login
                </button>
                <button type="button" onClick={() => switchRoute('landing')} className="hover:underline cursor-pointer">
                  Back to Home
                </button>
              </div>
            </form>
          )}

          {route === 'client-login' && (
            <form onSubmit={handleClientSubmit} className="space-y-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1E1D1B]">Client Login</h2>
                <p className="text-sm text-[#5C5852] mt-1">Route: /client/login · Access designs, cart &amp; project tracking</p>
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-sm">
                  {success}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1E1D1B]">Email Address</label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DFD6C7] text-sm focus:outline-2 focus:outline-[#9E7B42]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#1E1D1B]">Password</label>
                <input
                  type="password"
                  required
                  value={clientPassword}
                  onChange={(e) => setClientPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DFD6C7] text-sm focus:outline-2 focus:outline-[#9E7B42]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In to Client Portal
              </button>
              <div className="flex items-center justify-between pt-2 text-xs text-[#5C5852]">
                <button
                  type="button"
                  onClick={() => switchRoute('client-register')}
                  className="text-[#9E7B42] font-semibold hover:underline cursor-pointer"
                >
                  Create Client Account
                </button>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => switchRoute('admin-login')} className="hover:underline cursor-pointer">
                    Admin Login
                  </button>
                  <button type="button" onClick={() => switchRoute('landing')} className="hover:underline cursor-pointer">
                    Home
                  </button>
                </div>
              </div>
            </form>
          )}

          {route === 'client-register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1E1D1B]">Client Registration</h2>
                <p className="text-sm text-[#5C5852] mt-1">Route: /client/register · Automatically syncs to Admin Clients</p>
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Email</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Phone</label>
                  <input
                    type="text"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold">Address</label>
                <textarea
                  rows={2}
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Password</label>
                  <input
                    type="password"
                    minLength={6}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Confirm Password</label>
                  <input
                    type="password"
                    minLength={6}
                    required
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFD6C7] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#9E7B42] hover:bg-[#856532] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Create Account
              </button>
              <div className="flex items-center justify-between pt-2 text-xs text-[#5C5852]">
                <button
                  type="button"
                  onClick={() => switchRoute('client-login')}
                  className="text-[#9E7B42] font-semibold hover:underline cursor-pointer"
                >
                  Sign In
                </button>
                <button type="button" onClick={() => switchRoute('landing')} className="hover:underline cursor-pointer">
                  Back to Home
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
