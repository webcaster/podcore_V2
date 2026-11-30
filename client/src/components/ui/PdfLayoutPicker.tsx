import { useState, useEffect } from 'react';
import { FileText, ChevronDown } from 'lucide-react';
import { pdfLayoutsApi } from '../../lib/api';

interface PdfLayoutPickerProps {
  exportType: 'episode' | 'idea' | 'calendar' | 'invoice' | 'confirmation' | 'booking_calendar' | 'performance_report' | 'sponsor_dossier' | 'sponsor_offer' | 'question_pool' | 'season_planning' | 'interview_partner';
  value: string;
  onChange: (layoutId: string) => void;
  className?: string;
}

export default function PdfLayoutPicker({ exportType, value, onChange, className = '' }: PdfLayoutPickerProps) {
  const [layouts, setLayouts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
    pdfLayoutsApi.list()
      .then(data => {
        // Show layouts matching this type or 'all'
        const filtered = data.filter((l: any) => l.exportType === exportType || l.exportType === 'all');
        setLayouts(filtered);
        // Auto-select default if nothing selected
        if (!value) {
          const def = filtered.find((l: any) => l.isDefault) || filtered[0];
          if (def) onChange(def.id);
        }
      })
      .catch(() => setLoadError(true))
      .finally(() => setIsLoading(false));
  }, [exportType]);

  if (isLoading) return <p className={`text-xs text-text-muted ${className}`}>PDF-Layouts werden geladen …</p>;
  if (loadError) return <p role="status" className={`text-xs text-accent-orange ${className}`}>PDF-Layouts konnten nicht geladen werden. Das Standardlayout bleibt aktiv.</p>;
  if (layouts.length === 0) return <p className={`text-xs text-text-muted ${className}`}>Kein eigenes Layout für diesen Export. Standardlayout wird verwendet.</p>;

  return (
    <div className={`relative ${className}`}>
        <label htmlFor={`pdf-layout-${exportType}`} className="sr-only">PDF-Layout auswählen</label>
        <select
          id={`pdf-layout-${exportType}`}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="appearance-none w-full bg-obsidian-800 border border-surface-border rounded px-2 py-1 pr-6 text-xs text-text-primary cursor-pointer hover:border-accent-purple/50 transition-colors"
        >
          {layouts.map(l => (
            <option key={l.id} value={l.id}>
              {l.name}{l.isDefault ? ' (Standard)' : ''}
            </option>
          ))}
        </select>
        <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
      </div>
  );
}
