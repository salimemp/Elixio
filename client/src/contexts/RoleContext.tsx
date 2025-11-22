import React, { createContext, useContext, ReactNode } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';

export type UserRole = 'creator' | 'buyer' | 'admin' | null;

interface RoleContextType {
  role: UserRole;
  isCreator: boolean;
  isBuyer: boolean;
  isAdmin: boolean;
  canAccessCreatorTools: boolean;
  canAccessBuyerTools: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  // Determine role from user data
  const role: UserRole = user?.role as UserRole || null;
  const isCreator = role === 'creator' || role === 'admin';
  const isBuyer = role === 'buyer' || role === 'admin';
  const isAdmin = role === 'admin';

  const value: RoleContextType = {
    role,
    isCreator,
    isBuyer,
    isAdmin,
    canAccessCreatorTools: isCreator,
    canAccessBuyerTools: isBuyer,
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextType {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
