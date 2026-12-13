/* eslint-disable react-refresh/only-export-components */
// client/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, socket } from '../api/client';
import { DEMO_USERS } from '../data/mockData';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usersList, setUsersList] = useState(DEMO_USERS);

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('fd_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Reusable helper for manual refresh after registration
  const refreshUsers = useCallback(async () => {
    try {
      const res = await api.get('/admin/users');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setUsersList(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch users from backend:', err.message);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitialUsers = async () => {
      try {
        const res = await api.get('/admin/users');
        if (!isMounted || !Array.isArray(res.data) || res.data.length === 0) return;

        setUsersList(res.data);

        const saved = localStorage.getItem('fd_current_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          const fresh = res.data.find((u) => u.id === parsed.id);
          if (fresh && fresh.accountStatus !== parsed.accountStatus) {
            setCurrentUser(fresh);
            localStorage.setItem('fd_current_user', JSON.stringify(fresh));
          }
        }
      } catch (err) {
        console.error('Failed to fetch users from backend:', err.message);
      }
    };

    loadInitialUsers();

    // Real-time Socket.io listener jab Admin approve/reject kare
    socket.on('user_status_updated', loadInitialUsers);

    return () => {
      isMounted = false;
      socket.off('user_status_updated', loadInitialUsers);
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('fd_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('fd_current_user');
    }
  }, [currentUser]);

  // Live Login Handler (Supabase PostgreSQL)
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('fd_token', res.data.token);
        setCurrentUser(res.data.user);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: 'Invalid email or password.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid email or password.',
      };
    }
  };

  // Live Role-Based Registration (Customer = approved, Vendor/Rider = pending)
  const registerUser = async (formData) => {
    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: formData.role,
      city: formData.city || 'Multan, PK',
      address: formData.address || '',
      shopDetails:
        formData.role === 'vendor'
          ? {
              shopName: formData.shopName,
              vendorCode: `#V-${Math.floor(105 + Math.random() * 890)}`,
              hubLocation: formData.hubLocation || 'Multan Express Hub',
              cnicOrLicense: formData.cnicOrLicense,
              payoutMethod: formData.payoutMethod || 'JazzCash',
              payoutAccount: formData.payoutAccount,
              isOpen: true,
            }
          : null,
      riderDetails:
        formData.role === 'rider'
          ? {
              cnicNumber: formData.cnicNumber,
              bikePlate: formData.bikePlate,
              licenseNumber: formData.licenseNumber,
              thermalTempC: 6,
              rating: 5.0,
              totalDrops: 0,
              isOnline: false,
            }
          : null,
    };

    try {
      const res = await api.post('/auth/register', payload);
      if (res.data.success) {
        setCurrentUser(res.data.user);
        await refreshUsers();
        return { success: true, user: res.data.user };
      }
      return { success: false, message: 'Registration failed.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'An account with this email already exists.',
      };
    }
  };

  // Live Admin Action: Approve or Reject Vendor / Rider in Supabase
  const updateUserStatus = async (userId, newStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, accountStatus: newStatus } : u))
      );
      if (currentUser && currentUser.id === userId) {
        setCurrentUser((prev) => ({ ...prev, accountStatus: newStatus }));
      }
    } catch (err) {
      console.error('Failed to update user status:', err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('fd_token');
    localStorage.removeItem('fd_current_user');
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        usersList,
        login,
        registerUser,
        updateUserStatus,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);