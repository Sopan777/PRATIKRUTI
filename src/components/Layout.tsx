import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

interface LayoutProps {
  children: ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
}

export function Layout({ children, maxWidth = '3xl' }: LayoutProps) {
  return (
    <div className="report-layout min-h-screen">
      <header className="report-header">
        <Link to="/">
          <Logo size={42} variant="full" />
        </Link>
        <Link to="/" className="text-button">
          Home →
        </Link>
      </header>
      <div className={`report-content mx-auto px-4 py-8 max-w-${maxWidth}`}>
        {children}
      </div>
    </div>
  );
}
