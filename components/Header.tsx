
import React from 'react';

const LogoIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-8 h-8 text-[#b58900]"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-2h2v2h-2zm0-4v-6h2v6h-2z" />
    <path fill="none" d="M0 0h24v24H0z" />
    <path d="M11 7h2v6h-2zm0 4h2v2h-2zm-9 1c0 4.41 3.59 8 8 8s8-3.59 8-8-3.59-8-8-8-8 3.59-8 8zm10-5h-2V5h2v2zm0 10h-2v-2h2v2z" opacity=".3"/>
  </svg>
);

export const Header: React.FC = () => {
  return (
    <header className="bg-[#eee8d5] shadow-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <span className="text-2xl font-bold text-[#586e75]">معاني الأسماء</span>
        </div>
      </div>
    </header>
  );
};
