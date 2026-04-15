'use client';

interface ButtonProps {
  label?: string;
  onClick?: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export default function Button({
  label = 'NÚT',
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: ButtonProps) {
  const base = `btn-custom btn-${variant} btn-size-${size}${fullWidth ? ' btn-full' : ''} ${className}`;
  return (
    <>
      <button className={base} onClick={onClick}>
        {label}
      </button>
      <style jsx>{`
        .btn-custom {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: var(--font-body);
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          border: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
        }
        .btn-size-sm { font-size: 11px; padding: 8px 18px; }
        .btn-size-md { font-size: 12px; padding: 11px 28px; }
        .btn-size-lg { font-size: 13px; padding: 14px 36px; }
        .btn-full { width: 100%; }

        .btn-primary {
          background: var(--black);
          color: var(--white);
        }
        .btn-primary:hover { background: #333; }

        .btn-outline {
          background: transparent;
          color: var(--black);
          border: 1.5px solid var(--black);
        }
        .btn-outline:hover { background: var(--black); color: var(--white); }

        .btn-accent {
          background: var(--accent);
          color: var(--white);
        }
        .btn-accent:hover { background: var(--accent-dark); }

        .btn-ghost {
          background: transparent;
          color: var(--gray-600);
          padding-left: 0;
          padding-right: 0;
          border-bottom: 1px solid transparent;
        }
        .btn-ghost:hover { color: var(--black); border-bottom-color: var(--black); }
      `}</style>
    </>
  );
}
