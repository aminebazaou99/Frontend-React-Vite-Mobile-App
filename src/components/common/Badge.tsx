interface BadgeProps {
  variant: 'success' | 'warning' | 'neutral' | 'brand';
  children: React.ReactNode;
}

const STYLES: Record<string, string> = {
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  neutral: 'bg-gray-100 text-gray-600',
  brand: 'bg-brand-100 text-brand-700',
};

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[variant]}`}
    >
      {children}
    </span>
  );
}
