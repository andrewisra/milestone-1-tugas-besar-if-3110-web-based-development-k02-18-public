import { ReactNode, useEffect } from 'react';

const GLOBAL_STYLES = `
:root {
  --primary: #facc15;
  --primary-strong: #fb923c;
  --surface: #ffffff;
  --muted: #6b7280;
  --border: #e5e7eb;
  --shadow-soft: 0 8px 24px rgba(0,0,0,0.08);
  --soft: #faf8ef;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  margin: 0;
  background: var(--soft);
  font: 16px/1.5 system-ui, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
}
a { color: inherit; text-decoration: none; }
.btn-primary, .btn-outline {
  border-radius: 12px;
  padding: 10px 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
  border: none;
}
.btn-primary {
  background: var(--primary);
  color: #0f172a;
  box-shadow: var(--shadow-soft);
}
.btn-primary:hover { background: var(--primary-strong); color: #fff; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; }
.btn-outline {
  background: transparent;
  border: 1px solid var(--border);
  color: #1a1a1a;
}
.btn-outline:hover { border-color: #cbd5e1; background: #f8fafc; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow-soft);
}
.section-title {
  font-weight: 700;
  font-size: 18px;
  margin-bottom: 8px;
}
`;

interface PageContainerProps {
  children: ReactNode;
  maxWidth?: number | string;
}

/**
 * Provides a centered layout shell and injects light global styling so the
 * auction pages look presentable even without a full design system.
 */
export default function PageContainer({ children, maxWidth = 1200 }: PageContainerProps) {
  useEffect(() => {
    if (document.getElementById('auction-global-style')) return;
    const style = document.createElement('style');
    style.id = 'auction-global-style';
    style.innerHTML = GLOBAL_STYLES;
    document.head.appendChild(style);
  }, []);

  return (
    <div
      className="page-shell"
      style={{
        maxWidth,
        margin: '0 auto',
        padding: '28px 22px 42px',
      }}
    >
      {children}
    </div>
  );
}
