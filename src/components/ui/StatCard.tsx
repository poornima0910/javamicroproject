import { type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  accent?: 'blue' | 'green' | 'red' | 'navy' | 'amber';
  iconClass?: string;
}

const accents: Record<NonNullable<StatCardProps['accent']>, string> = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  navy: 'bg-navy-50 text-navy-700',
  amber: 'bg-amber-50 text-amber-600',
};

export default function StatCard({ icon: Icon, label, value, accent = 'blue' }: StatCardProps) {
  return (
    <div className="card p-5 flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`p-3 rounded-xl ${accents[accent]}`}>
        <Icon size={24} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-display font-bold text-navy-900 leading-tight mt-0.5 truncate">
          {value}
        </p>
      </div>
    </div>
  );
}
