
import React from 'react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-[#eee8d5] py-4 mt-8">
      <div className="container mx-auto text-center text-[#657b83]">
        <p>&copy; {currentYear} معاني الأسماء. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
};
