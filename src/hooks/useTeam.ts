"use client";
import { useState, useEffect } from 'react';
import { rolesApi } from '@/lib/api';

export interface RoleDto {
  id: string;
  key: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem?: boolean;
}

export interface TeamMember {
  userId: string;
  name: string;
  email: string;
  primaryRole: string;
  roles: string[];
  effectivePermissions: string[];
}

export interface CreateMemberInput {
  name: string;
  email: string;
  password: string;
  roleKey: string;
}

// Fallback por si el backend devuelve lista vacía en pruebas
const FALLBACK_ROLES: RoleDto[] = [
  {
    id: 'role-1',
    key: 'tenant_admin',
    name: 'Administrador',
    description: 'Acceso total al panel, menú, estadísticas, configuración y equipo.',
    permissions: ['*'],
    isSystem: true,
  },
  {
    id: 'role-2',
    key: 'manager',
    name: 'Encargado',
    description: 'Gestiona platos, categorías y disponibilidad del menú.',
    permissions: ['catalog:write', 'availability:write'],
    isSystem: true,
  },
  {
    id: 'role-3',
    key: 'kitchen_staff',
    name: 'Cocina',
    description: 'Solo puede pausar o activar la disponibilidad de platos.',
    permissions: ['availability:write'],
    isSystem: true,
  },
];

// Mock inicial con la misma forma que StaffRolesDto
const INITIAL_MOCK_MEMBERS: TeamMember[] = [
  {
    userId: 'mock-1',
    name: 'Admin Principal',
    email: 'admin@bistrogourmet.com',
    primaryRole: 'tenant_admin',
    roles: ['tenant_admin'],
    effectivePermissions: ['*'],
  },
  {
    userId: 'mock-2',
    name: 'Lucas Cocina',
    email: 'cocina@bistrogourmet.com',
    primaryRole: 'kitchen_staff',
    roles: ['kitchen_staff'],
    effectivePermissions: ['availability:write'],
  },
];

export function useTeam() {
  const [roles, setRoles] = useState<RoleDto[]>(FALLBACK_ROLES);
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MOCK_MEMBERS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRoles = async () => {
      const token = localStorage.getItem('resto_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await rolesApi.getAll(token);
        if (Array.isArray(data) && data.length > 0) {
          setRoles(data);
        }
      } catch (error) {
        console.error("Error al cargar roles (usando fallback):", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoles();
  }, []);

  const createMember = async (input: CreateMemberInput) => {
    const selectedRole = roles.find((r) => r.key === input.roleKey);

    // TODO: Reemplazar por POST /api/v1/admin/staff cuando Manu lo suba
    const newMember: TeamMember = {
      userId: `mock-${Date.now()}`,
      name: input.name,
      email: input.email,
      primaryRole: input.roleKey,
      roles: [input.roleKey],
      effectivePermissions: selectedRole?.permissions || [],
    };

    setMembers((prev) => [...prev, newMember]);
  };

  const updateMemberRole = async (userId: string, newRoleKey: string) => {
    const selectedRole = roles.find((r) => r.key === newRoleKey);

    // TODO: Cuando existan userIds reales, descomentar la llamada al backend:
    // const token = localStorage.getItem('resto_token');
    // if (token) await rolesApi.updateStaffRoles(userId, { roles: [newRoleKey], primaryRole: newRoleKey }, token);

    setMembers((prev) =>
      prev.map((m) =>
        m.userId === userId
          ? {
              ...m,
              primaryRole: newRoleKey,
              roles: [newRoleKey],
              effectivePermissions: selectedRole?.permissions || [],
            }
          : m
      )
    );
  };

  const removeMember = async (userId: string) => {
    // TODO: Reemplazar por DELETE /api/v1/admin/staff/{userId} cuando Manu lo suba
    setMembers((prev) => prev.filter((m) => m.userId !== userId));
  };

  return {
    roles,
    members,
    isLoading,
    createMember,
    updateMemberRole,
    removeMember,
  };
}