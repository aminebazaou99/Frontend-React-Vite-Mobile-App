interface AlertProps {
  variant: 'error' | 'success' | 'info';
  title?: string;
  message: string;
}

const STYLES: Record<string, { box: string; icon: string }> = {
  error: { box: 'bg-red-50 border-red-200 text-red-800', icon: 'text-red-500' },
  success: { box: 'bg-green-50 border-green-200 text-green-800', icon: 'text-green-500' },
  info: { box: 'bg-blue-50 border-blue-200 text-blue-800', icon: 'text-blue-500' },
};

export function Alert({ variant, title, message }: AlertProps) {
  const s = STYLES[variant];

  return (
    <div className={`flex gap-3 rounded-lg border px-4 py-3 text-sm ${s.box}`} role="alert">
      <div className={`mt-0.5 shrink-0 ${s.icon}`}>
        {variant === 'error' && (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
        )}
        {variant === 'success' && (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        )}
        {variant === 'info' && (
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <p className={title ? 'mt-0.5' : ''}>{message}</p>
      </div>
    </div>
  );
}
