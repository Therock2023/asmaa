
import React from 'react';
import type { NameInfo } from '../types';

interface NameCardProps {
  nameInfo: NameInfo;
}

const Tag: React.FC<{ label: string; value: string; colorClass: string }> = ({ label, value, colorClass }) => (
    <div className="flex flex-col items-center">
        <span className="text-sm text-[#657b83] mb-1">{label}</span>
        <span className={`px-4 py-1 rounded-full text-md font-semibold ${colorClass}`}>
            {value}
        </span>
    </div>
);

export const NameCard: React.FC<NameCardProps> = ({ nameInfo }) => {
  const { name, meaning, origin, gender } = nameInfo;

  return (
    <article className="bg-white/50 backdrop-blur-sm shadow-xl rounded-2xl p-6 md:p-8 mb-12 border border-[#d3cbb7]">
      <div className="text-center mb-6">
        <h2 className="calligraphy text-7xl md:text-9xl text-[#b58900] mb-4">{name}</h2>
      </div>
      
      <div className="text-center mb-8 space-y-2">
          <h3 className="text-2xl font-bold text-[#586e75]">المعنى والأصل</h3>
          <p className="text-[#073642] text-lg leading-relaxed max-w-3xl mx-auto">{meaning}</p>
      </div>

      <div className="flex justify-center items-center gap-6 md:gap-10 pt-6 border-t border-[#eee8d5]">
        <Tag 
          label="الجنس" 
          value={gender} 
          colorClass={gender === 'ذكر' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'}
        />
        <Tag 
          label="الأصل" 
          value={origin} 
          colorClass="bg-green-100 text-green-800"
        />
      </div>
    </article>
  );
};
