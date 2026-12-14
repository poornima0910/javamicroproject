import { CardSkeleton } from './CardSkeleton';

export default function LoadingView({ label }: { label: string }) {
  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <div className="h-8 w-56 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-4 w-80 bg-slate-100 rounded mt-2 animate-pulse" />
      </div>
      <CardSkeleton count={6} />
      <p className="text-sm text-slate-400 mt-6 animate-pulse">{label}</p>
    </div>
  );
}
