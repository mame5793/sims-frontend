"use client";
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { staffService } from '@/services/staffService';
import { 
  User, Lock, Trash2, Save, Eye, EyeOff, 
  ShieldAlert, CheckCircle2, Loader2, AlertTriangle, ChevronRight
} from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [name, setName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);

  // ADMIN Check: Hide Danger Zone for Admins
  const isAdmin = user?.role === 'ADMIN';

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await staffService.updateProfile({ name });
      setMessage({ type: 'success', text: 'Profile updated' });
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] p-3 md:p-8 lg:p-10">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Settings</h1>
            <p className="text-xs text-slate-500">Manage account preferences</p>
          </div>
         
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          
          <nav className="flex md:flex-col gap-1 w-full md:w-56 overflow-x-auto no-scrollbar border-b md:border-b-0 pb-2 md:pb-0">
            <TabBtn active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<User size={16}/>} label="General" />
            <TabBtn active={activeTab === 'security'} onClick={() => setActiveTab('security')} icon={<Lock size={16}/>} label="Security" />
            
            {!isAdmin && (
              <TabBtn 
                active={activeTab === 'danger'} 
                onClick={() => setActiveTab('danger')} 
                icon={<Trash2 size={16}/>} 
                label="Deactivation" 
                isDanger 
              />
            )}
          </nav>

          <main className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 md:p-8">
              
              {message.text && (
                <div className={`mb-6 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-1 ${
                  message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}>
                  {message.type === 'success' ? <CheckCircle2 size={14}/> : <AlertTriangle size={14}/>}
                  {message.text}
                </div>
              )}

              {activeTab === 'profile' && (
                <form onSubmit={handleUpdateProfile} className="space-y-5 animate-in fade-in duration-300">
                  <InputBox label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                  <InputBox label="Email Address" value={user?.email} disabled isReadOnly />
                  <div className="pt-2">
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-all shadow-sm active:scale-95">
                      {loading ? <Loader2 size={14} className="animate-spin"/> : <Save size={14}/>}
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'security' && (
                <form className="space-y-5 animate-in fade-in duration-300">
                  <div className="relative">
                    <InputBox label="New Password" type={showPass ? "text" : "password"} value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-8 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  </div>
                  <InputBox label="Confirm New Password" type="password" value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} />
                  <div className="pt-2">
                    <button className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-black transition-all active:scale-95">
                      {loading ? <Loader2 size={14} className="animate-spin"/> : "Update Password"}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'danger' && !isAdmin && (
                <div className="space-y-6 animate-in zoom-in-95 duration-200">
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 flex gap-4 items-start">
                    <ShieldAlert size={20} className="text-rose-500 mt-1 shrink-0" />
                    <div>
                      <h3 className="font-bold text-rose-900 text-sm">Close Account</h3>
                      <p className="text-rose-600 text-xs leading-relaxed mt-1">
                        Deactivating will logout your session immediately. A manager must manually reactivate you to regain access.
                      </p>
                    </div>
                  </div>
                  <button className="w-full py-3 border border-rose-200 text-rose-500 rounded-lg text-xs font-bold hover:bg-rose-500 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-2">
                    <Trash2 size={14}/> Yes, Deactivate my Account
                  </button>
                </div>
              )}

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}


function TabBtn({ active, onClick, icon, label, isDanger }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-all min-w-max md:min-w-0
      ${active 
        ? (isDanger ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600') 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
    >
      <div className="flex items-center gap-2">
        {icon}
        {label}
      </div>
      {active && <ChevronRight size={14} className="hidden md:block opacity-50" />}
    </button>
  );
}

function InputBox({ label, isReadOnly, ...props }: any) {
  return (
    <div className="space-y-1.5 group">
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">
        {label}
      </label>
      <input 
        className={`w-full px-4 py-2 text-sm border rounded-lg outline-none transition-all
        ${isReadOnly 
          ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed italic' 
          : 'border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-white text-slate-700'}`} 
        {...props} 
      />
    </div>
  );
}