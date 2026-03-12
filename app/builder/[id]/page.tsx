'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragEndEvent 
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { 
  Type, Hash, Calendar, CheckSquare, List, 
  Plus, Save, ChevronLeft, Heading, AtSign, 
  MapPin, Phone, ShieldCheck, FileUp, Sparkles,
  AlignLeft, TextQuote, Minus, Image as ImageIcon,
  MousePointer2, CheckCircle2, PenTool, PlaySquare
} from 'lucide-react';
import { SortableField } from '@/components/SortableField';

// The full 20-component Widget Library
const FIELD_TYPES = [
  { type: 'header', label: 'Heading', icon: <Heading size={18} /> },
  { type: 'full_name', label: 'Full Name', icon: <User size={18} /> },
  { type: 'email', label: 'Email', icon: <AtSign size={18} /> },
  { type: 'address', label: 'Address', icon: <MapPin size={18} /> },
  { type: 'phone', label: 'Phone', icon: <Phone size={18} /> },
  { type: 'date', label: 'Date Picker', icon: <Calendar size={18} /> },
  { type: 'signature', label: 'Signature', icon: <PenTool size={18} /> },
  
  { type: 'text', label: 'Short Text', icon: <Type size={18} /> },
  { type: 'long_text', label: 'Long Text', icon: <AlignLeft size={18} /> },
  { type: 'paragraph', label: 'Paragraph', icon: <TextQuote size={18} /> },
  { type: 'select', label: 'Dropdown', icon: <List size={18} /> },
  { type: 'single_choice', label: 'Single Choice', icon: <MousePointer2 size={18} /> },
  { type: 'multiple_choice', label: 'Multiple Choice', icon: <CheckSquare size={18} /> },
  
  { type: 'number', label: 'Number', icon: <Hash size={18} /> },
  { type: 'image', label: 'Image', icon: <ImageIcon size={18} /> },
  { type: 'file_upload', label: 'File Upload', icon: <FileUp size={18} /> },
  { type: 'captcha', label: 'Captcha', icon: <ShieldCheck size={18} /> },
  { type: 'submit_button', label: 'Submit Button', icon: <PlaySquare size={18} /> },
  { type: 'divider', label: 'Divider', icon: <Minus size={18} /> },
];

// Helper to make User icon work since it's used in the list but not the import
function User({ size }: { size: number }) { return <Type size={size} />; }

export default function FormBuilder() {
  const { id } = useParams();
  const router = useRouter();
  const [fields, setFields] = useState<any[]>([]);
  const [docName, setDocName] = useState("");
  const [saving, setSaving] = useState(false);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    async function loadForm() {
      const { data } = await supabase.from('documents').select('*').eq('id', id).single();
      if (data) {
        setFields(data.fields || []);
        setDocName(data.pdf_name);
      }
    }
    loadForm();
  }, [id]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex(f => f.id === active.id);
        const newIndex = items.findIndex(f => f.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  const addField = (fieldType: string) => {
    const newField = {
      id: Math.random().toString(36).substr(2, 9),
      type: fieldType,
      label: fieldType.replace('_', ' ').toUpperCase(),
      placeholder: fieldType === 'image' ? 'https://source.unsplash.com/random' : 'Enter value...',
      required: false,
      // Initialize options for choice-based widgets
      options: ['select', 'single_choice', 'multiple_choice'].includes(fieldType) 
        ? ['Option 1', 'Option 2', 'Option 3'] 
        : []
    };
    setFields([...fields, newField]);
  };

  const removeField = (fieldId: string) => setFields(fields.filter(f => f.id !== fieldId));

  const updateField = (index: number, key: string, value: any) => {
    const newFields = [...fields];
    newFields[index][key] = value;
    setFields(newFields);
  };

  const saveForm = async () => {
    setSaving(true);
    const { error } = await supabase.from('documents').update({ fields }).eq('id', id);
    if (!error) {
      router.push(`/forms/${id}`);
    } else {
      alert("Error saving: " + error.message);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col md:flex-row">
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 p-6 flex flex-col shadow-xl z-10">
        <button onClick={() => router.push('/library')} className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest mb-8 hover:text-slate-900 transition-colors">
          <ChevronLeft size={16} /> Library
        </button>

        <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
          <Sparkles className="text-blue-600" size={24}/> Elements
        </h2>
        
        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-2 pb-10 scrollbar-hide">
          {FIELD_TYPES.map((f) => (
            <button
              key={f.type}
              onClick={() => addField(f.type)}
              className="flex flex-col items-center gap-2 text-center p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all group shadow-sm"
            >
              <div className="p-3 bg-white rounded-xl shadow-sm text-slate-400 group-hover:text-blue-600 border border-slate-50">
                {f.icon}
              </div>
              <span className="font-bold text-[10px] text-slate-700 uppercase tracking-tight">{f.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto pt-6 bg-white">
          <button 
            onClick={saveForm}
            disabled={saving}
            className="w-full py-4 bg-blue-600 text-white rounded-[2rem] font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50"
          >
            {saving ? 'Saving...' : <><Save size={20}/> SAVE SCHEMA</>}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-slate-900">{docName || 'Form Builder'}</h1>
            <p className="text-slate-400 font-medium mt-1 uppercase text-[10px] tracking-[0.2em]">Drag handles to reorder components</p>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-4 pb-20">
                {fields.map((field, index) => (
                  <SortableField
                    key={field.id}
                    id={field.id}
                    field={field}
                    index={index}
                    onUpdate={updateField}
                    onRemove={removeField}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {fields.length === 0 && (
            <div className="py-20 border-4 border-dashed border-slate-200 rounded-[3rem] text-center bg-slate-50/50">
              <p className="text-slate-300 font-black uppercase tracking-widest text-sm">Drop widgets here to build</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}