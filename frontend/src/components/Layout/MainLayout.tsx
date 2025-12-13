import React from 'react';
import { Header } from './Header';

interface MainLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <Header title={title} subtitle={subtitle} />
        <main>{children}</main>
      </div>
    </div>
  );
};

