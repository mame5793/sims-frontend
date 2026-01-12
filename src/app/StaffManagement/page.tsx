"use client";
import React, { useEffect, useState } from 'react';
import { useStaffStore } from '@/store/useStaffStore';
import { 
  UserPlus, Trash2, Key, Search, RefreshCw, 
  CheckCircle, UserMinus, X, AlertTriangle, MoreVertical, Mail, ShieldCheck 
} from 'lucide-react';

const StaffManagement = () => {
  const { 
    staffList, isLoading, fetchAllStaff, addStaff,
    removeStaff, activateStaff, updateUserRole, resetUserPassword 
  } = useStaffStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPass, setNewPass] = useState('');
  const [confirmAction, setConfirmAction] = useState<{type: string, user: any, val?: string} | null>(null);

  useEffect(() => { fetchAllStaff(); }, [fetchAllStaff]);

  const filteredStaff = staffList.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const executeAction = async () => {
    if (!confirmAction) return;
    const { type, user, val } = confirmAction;
    try {
      if (type === 'ROLE' && val) await updateUserRole(user.id, val);
      if (type === 'DEACTIVATE') await removeStaff(user.id);
      if (type === 'ACTIVATE') await activateStaff(user.id);
      setConfirmAction(null);
    } catch (err) { setConfirmAction(null); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 lg:p-10 antialiased text-slate-900">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Staff Control</h1>
            <p className="text-sm font-medium text-slate-500">Manage organizational access and roles</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
          >
            <UserPlus size={18} className="transition-transform group-hover:-translate-y-0.5" />
            Add Employee
          </button>
        </div>

        <div className="relative max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">Member</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">Permissions</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">Status</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredStaff.map((user) => (
                  <tr key={user.id} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${user.isActive ? 'bg-white border border-slate-200 text-indigo-600' : 'bg-slate-100 text-slate-400 opacity-60'}`}>
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${user.isActive ? 'text-slate-900' : 'text-slate-400 line-through'}`}>{user.name}</p>
                          <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1"><Mail size={10}/> {user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {user.role === 'ADMIN' ? (
                        <div className="flex items-center gap-1.5 text-slate-900 bg-slate-100 px-3 py-1 rounded-lg w-fit">
                          <ShieldCheck size={14} className="text-indigo-600"/>
                          <span className="text-[10px] font-black uppercase tracking-widest">Master</span>
                        </div>
                      ) : (
                        <select 
                          disabled={!user.isActive}
                          value={user.role}
                          onChange={(e) => setConfirmAction({ type: 'ROLE', user, val: e.target.value })}
                          className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-700 outline-none focus:ring-2 ring-indigo-500/20 cursor-pointer"
                        >
                          <option value="STAFF">CASHIER</option>
                          <option value="MANAGER">MANAGER</option>
                        </select>
                      )}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                        user.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {user.isActive ? 'Live' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end items-center gap-1">
                        {user.role !== 'ADMIN' && (
                          <>
                            <ActionButton icon={<Key size={16}/>} onClick={() => setSelectedUser(user)} title="Reset Security" color="hover:text-amber-500" />
                            {user.isActive ? (
                              <ActionButton icon={<Trash2 size={16}/>} onClick={() => setConfirmAction({ type: 'DEACTIVATE', user })} title="Deactivate" color="hover:text-rose-500" />
                            ) : (
                              <ActionButton icon={<RefreshCw size={16}/>} onClick={() => setConfirmAction({ type: 'ACTIVATE', user })} title="Reactivate" color="hover:text-emerald-500" />
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

     
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-110">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between mb-8">
              <h2 className="text-lg font-bold">New Staff Account</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                try {
                  await addStaff(Object.fromEntries(formData));
                  setShowAddModal(false);
                } catch (err: any) { alert(err.response?.data?.message); }
              }}
              className="space-y-4"
            >
              <ModalInput name="name" label="Full Name" placeholder="e.g. Sarah Connor" />
              <ModalInput name="email" label="Email Address" type="email" placeholder="sarah@sims.com" />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Role</label>
                  <select name="role" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold outline-none focus:ring-2 ring-indigo-500/20">
                    <option value="STAFF">CASHIER</option>
                    <option value="MANAGER">MANAGER</option>
                  </select>
                </div>
                <ModalInput name="password" label="Initial Pass" type="password" placeholder="••••••••" />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-xs tracking-[0.2em] mt-4 hover:bg-indigo-600 transition-all active:scale-[0.98]">
                PROVISION ACCOUNT
              </button>
            </form>
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-120">
          <div className="bg-white rounded-3xl p-6 w-full max-w-xs shadow-2xl text-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="font-bold text-slate-900">Confirm Action</h3>
            <p className="text-xs text-slate-500 mt-2 mb-6">
              Change status of <b>{confirmAction.user.name}</b>? This will affect system permissions immediately.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmAction(null)} className="flex-1 py-2.5 text-xs font-bold text-slate-400 hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
              <button onClick={executeAction} className="flex-1 py-2.5 bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-100 hover:bg-rose-600 transition-all">Execute</button>
            </div>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl">
            <h2 className="text-lg font-bold mb-1">Update Security</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">User: {selectedUser.name}</p>
            <input 
              type="text" 
              placeholder="New password" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold mb-6 outline-none focus:ring-2 ring-amber-500/20"
              onChange={(e) => setNewPass(e.target.value)}
            />
            <button 
              onClick={async () => {
                if(newPass.length < 6) return;
                await resetUserPassword(selectedUser.id, newPass);
                setSelectedUser(null);
              }}
              className="w-full bg-amber-500 text-white py-3.5 rounded-xl font-bold text-xs tracking-widest shadow-lg shadow-amber-100 active:scale-95 transition-all"
            >
              RESET PASSWORD
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


function ActionButton({ icon, onClick, title, color }: any) {
  return (
    <button 
      onClick={onClick} 
      title={title} 
      className={`p-2 text-slate-400 transition-all rounded-lg hover:bg-white hover:shadow-sm ${color}`}
    >
      {React.cloneElement(icon, { size: 16 })}
    </button>
  );
}

function ModalInput({ label, name, type = "text", placeholder }: any) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">{label}</label>
      <input 
        name={name} 
        required 
        type={type} 
        placeholder={placeholder} 
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold outline-none focus:ring-2 ring-indigo-500/20 focus:bg-white transition-all" 
      />
    </div>
  );
}

export default StaffManagement;