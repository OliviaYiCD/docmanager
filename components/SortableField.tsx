'use client';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';

interface SortableFieldProps {
  id: string;
  field: any;
  index: number;
  onUpdate: (index: number, key: string, value: any) => void;
  onRemove: (fieldId: string) => void;
}

export function SortableField({ id, field, index, onUpdate, onRemove }: SortableFieldProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.3 : 1, // Optional: make original card translucent
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex gap-6 group hover:shadow-md transition-shadow relative ${
        isDragging ? 'shadow-2xl border-blue-200' : ''
      }`}
    >
      {/* Draggable Handle */}
      <div 
        {...attributes} 
        {...listeners} 
        className="flex flex-col items-center gap-2 text-slate-300 mt-2 cursor-grab active:cursor-grabbing hover:text-blue-500"
      >
        <GripVertical size={24} />
      </div>

      <div className="flex-1 space-y-4">
        {/* Field Editor UI */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Field Label</label>
            <input 
              className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm font-bold focus:ring-2 ring-blue-500"
              value={field.label}
              onChange={(e) => onUpdate(index, 'label', e.target.value)}
            />
          </div>
          <div className="w-32">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Type</label>
            <div className="p-3 bg-slate-100 rounded-xl text-xs font-black text-slate-500 text-center uppercase">
              {field.type}
            </div>
          </div>
        </div>

        {/* Input Placeholder Hint */}
        <div className="flex items-center gap-4">
          <input 
            className="flex-1 bg-slate-50 border-none rounded-xl p-3 text-xs text-slate-500"
            placeholder="Placeholder text..."
            value={field.placeholder}
            onChange={(e) => onUpdate(index, 'placeholder', e.target.value)}
          />
          <button 
            onClick={() => onRemove(field.id)}
            className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}