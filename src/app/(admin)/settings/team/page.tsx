"use client";
import React, { useState } from 'react';
import { useTeam } from '@/hooks/useTeam';
import TeamTable from '@/components/admin/TeamTable';
import CreateMemberModal from '@/components/admin/CreateMemberModal';
import { useFeedback } from '@/components/providers/FeedbackProvider';

export default function TeamSettingsPage() {
  const { roles, members, isLoading, createMember, updateMemberRole, removeMember } = useTeam();
  const { showFeedback } = useFeedback();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateMember = async (...args: Parameters<typeof createMember>) => {
    try {
      await createMember(...args);
      setIsModalOpen(false);
      showFeedback({
        type: 'success',
        title: '¡Miembro agregado!',
        message: 'La cuenta se creó correctamente y ya aparece en tu equipo.',
      });
    } catch (error) {
      console.error('Error al crear miembro:', error);
      showFeedback({
        type: 'error',
        title: 'No se pudo agregar',
        message: 'Hubo un problema al crear la cuenta. Intentá nuevamente.',
      });
    }
  };

  const handleRoleChange = async (...args: Parameters<typeof updateMemberRole>) => {
    try {
      await updateMemberRole(...args);
      showFeedback({
        type: 'success',
        title: '¡Rol actualizado!',
        message: 'Los permisos del miembro se actualizaron correctamente.',
      });
    } catch (error) {
      console.error('Error al actualizar rol:', error);
      showFeedback({
        type: 'error',
        title: 'No se pudo cambiar el rol',
        message: 'Hubo un problema al actualizar los permisos.',
      });
    }
  };

  const handleRemoveMember = async (...args: Parameters<typeof removeMember>) => {
    try {
      await removeMember(...args);
      showFeedback({
        type: 'success',
        title: '¡Miembro eliminado!',
        message: 'El usuario fue dado de baja del equipo.',
      });
    } catch (error) {
      console.error('Error al eliminar miembro:', error);
      showFeedback({
        type: 'error',
        title: 'No se pudo eliminar',
        message: 'Hubo un problema al dar de baja al miembro.',
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Equipo y permisos</h2>
          <p className="text-sm text-gray-500 mt-1">
            Creá cuentas para tus empleados y asignales un rol predefinido.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:brightness-90 transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Agregar miembro
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400 py-8 text-center">Cargando equipo...</p>
      ) : (
        <TeamTable
          members={members}
          roles={roles}
          onRoleChange={handleRoleChange}
          onRemove={handleRemoveMember}
        />
      )}

      <CreateMemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        roles={roles}
        onCreate={handleCreateMember}
      />
    </div>
  );
}