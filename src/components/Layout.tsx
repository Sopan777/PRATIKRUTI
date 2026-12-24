import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
}

export function Layout({ children, maxWidth = '3xl' }: LayoutProps) {
  return (
    <div className="min-h-screen">
      <div className={`mx-auto px-4 py-8 max-w-${maxWidth}`}>
        {children}
      </div>
    </div>
  );
}
