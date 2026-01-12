import { create } from 'zustand';
import { staffService } from '@/services/staffService';

interface StaffState {
  staffList: any[];
  isLoading: boolean;
  fetchAllStaff: () => Promise<void>;
  addStaff: (data: any) => Promise<void>;
  removeStaff: (id: number) => Promise<void>;
  updateUserRole: (userId: number, newRole: string) => Promise<void>;
  activateStaff: (id: number) => Promise<void>; // Added this
resetUserPassword: (userId: number, password: string) => Promise<void>;
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staffList: [],
  isLoading: false,
  addStaff: async (data) => {
  try {
    await staffService.registerStaff(data);
    await get().fetchAllStaff(); // Refresh the list
  } catch (error: any) {
    console.error("Store addStaff error:", error);
    throw error; // Re-throw so the UI catch block can see it
  }
},
updateUserRole: async (userId, newRole) => {
  try {
    // Force numbers and exact keys
    await staffService.updateRole(userId, newRole);
    await get().fetchAllStaff(); 
  } catch (error: any) {
    // Log the full error to see status codes
    console.error("Full Error Object:", error);
    const message = error.response?.data?.message || "Role update failed";
    alert(message); // Show the specific error to the admin
    throw error;
  }
},

resetUserPassword: async (userId, password) => {
  await staffService.resetPassword(userId, password);
  // No refresh needed for password, just show success alert in UI
},
  fetchAllStaff: async () => {
    set({ isLoading: true });
    try {
      const res = await staffService.getAllStaff();
      set({ staffList: res.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      console.error("Error fetching staff:", error);
    }
  },

  
  

  removeStaff: async (id) => {
    await staffService.deactivateUser(id);
    await get().fetchAllStaff(); // Refresh to update the UI status
  },
 activateStaff: async (id: number) => {
    try {
      await staffService.activateUser(id);
      await get().fetchAllStaff(); // Refresh the list to update UI
    } catch (error) {
      console.error("Activation failed", error);
    }
  },
}));