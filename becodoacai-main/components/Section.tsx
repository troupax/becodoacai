import React from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  color?: 'purple' | 'green';
}

export const Section: React.FC<SectionProps> = ({ title, children, className = '', color = 'purple' }) => {
  const headerColor = color === 'purple' ? 'bg-brand-purple' : 'bg-brand-green';

  return (
    <div className={`bg-white rounded-2xl shadow-lg overflow-hidden border border-stone-200 mb-6 ${className}`}>
      <div className={`${headerColor} py-3 px-4 sm:px-6`}>
        <h2 className="text-white font-bold text-lg sm:text-xl text-center uppercase tracking-wide">
          {title}
        </h2>
      </div>
      <div className="p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
};