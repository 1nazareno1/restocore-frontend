"use client";
import React from 'react';
import { RoleDto, TeamMember } from '@/hooks/useTeam';

interface TeamTableProps {
  members: TeamMember[];
  roles: RoleDto[];
  onRoleChange: (userId: string, newRoleKey: string) => void;
  onRemove: (userId: string) => void;
}

export default function TeamTable({
  members,
  roles,
  onRoleChange,
  onRemove,
}: TeamTableProps) {
  if (members.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl">
        <p className="text-sm font-medium text-gray-500">
          Todavía no hay miembros en tu equipo.
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Usá el botón de arriba para crear el primer perfil.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            <th className="py-3 px-4">Miembro</th>
            <th className="py-3 px-4">Rol asignado</th>
            <th className="py-3 px-4 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {members.map((member) => {
            const currentRole = roles.find((r) => r.key === member.primaryRole);

            return (
              <tr key={member.userId} className="hover:bg-gray-50/50 transition-colors">
                {/* Avatar + Nombre + Email */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand/10 text-brand font-bold text-sm flex items-center justify-center shrink-0">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </div>
                  </div>
                </td>

                {/* Selector de Rol */}
                <td className="py-4 px-4">
                  <select
                    value={member.primaryRole}
                    onChange={(e) => onRoleChange(member.userId, e.target.value)}
                    className="text-sm font-medium text-gray-800 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
                  >
                    {roles.map((role) => (
                      <option key={role.key} value={role.key}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                  {currentRole?.description && (
                    <p className="text-[11px] text-gray-400 mt-1 max-w-xs">
                      {currentRole.description}
                    </p>
                  )}
                </td>

                {/* Eliminar */}
                <td className="py-4 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`¿Seguro que querés eliminar a ${member.name} del equipo?`)) {
                        onRemove(member.userId);
                      }
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar miembro"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}