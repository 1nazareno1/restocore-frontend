import React from 'react';


export interface ProductFormData {
    name: string;
    description: string;
    price: string;
    categoryId: string;
    isAvailable: boolean;
    imageUrl: string;
};
interface ProductFormProps {
    // Datos que recibe el formulario para crear o editar un producto
    formData: ProductFormData;
    isEditMode: boolean;
    categories: any[];
    imagePreview: string | null;

    // los pulsos que envia el formulario
    onSubmit:() => void;   // apretaron guardar
    onCancel: () => void;  //apretaron cancelar

    // el usuario escribio algo nuevo en el formulario
    onChangeForm: ( newData: ProductFormData ) => void;
    // el usuaro selecciono una nueva imagen
    onImageChange: ( e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ProductForm({
    formData,
    isEditMode,
    categories,
    imagePreview,
    onSubmit,
    onCancel,
    onChangeForm,
    onImageChange
}: ProductFormProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);



  return(
    <div>
      <div className="max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              
              <div className="mb-5">
                <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">Imagen</label>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={onImageChange} 
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                />

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-brand/30 rounded-xl flex flex-col items-center justify-center text-brand hover:bg-orange-50 transition-colors cursor-pointer overflow-hidden relative"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center bg-orange-50/50 w-full h-full justify-center">
                      <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span className="text-xs font-medium">Haz clic para subir una imagen</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">Nombre del plato *</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => onChangeForm({...formData, name: e.target.value})}
                  placeholder="Ej: Hamburguesa Doble" 
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium" 
                />
              </div>

              <div className="mb-5">
                <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">Descripción</label>
                <textarea 
                  rows={3} 
                  value={formData.description}
                  onChange={(e) => onChangeForm({...formData, description: e.target.value})}
                  placeholder="Descripción del plato" 
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-none text-gray-900 font-medium"
                ></textarea>
              </div>

              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">Precio *</label>
                  <input 
                    type="text" 
                    value={formData.price} 
                    onChange={(e) => onChangeForm({...formData, price: e.target.value})}
                    placeholder="$ Ej: 8500" 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-gray-900 font-medium" 
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-2">Categorías *</label>
                    <select 
                      value={formData.categoryId}
                      onChange={(e) => onChangeForm({...formData, categoryId: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand bg-white text-gray-900 font-medium"
                    >
                      {categories?.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option> 
                      ))}
                    </select>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-8 border border-gray-100">
                <div>
                  <p className="font-bold text-gray-900">Visibilidad</p>
                  <p className="text-xs text-gray-500 mt-0.5">Mostrar este artículo en el menú en vivo</p>
                </div>
                <button 
                  type="button"
                  onClick={() => onChangeForm({...formData, isAvailable: !formData.isAvailable})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.isAvailable ? 'bg-brand' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isAvailable ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button onClick={() => onCancel()} className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-800 uppercase tracking-wider transition-colors">Cancelar</button>
                <button 
                  onClick={onSubmit}
                  className="bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#a8360d] transition-colors shadow-sm"
                >
                  {isEditMode ? 'Guardar Cambios' : '+ Crear Plato'}
                </button>
              </div>
            </div>
    </div>
  );
} 











































