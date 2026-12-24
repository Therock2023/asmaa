import React from 'react';

interface SearchBarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

const SearchIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-gray-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

export const SearchBar: React.FC<SearchBarProps> = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="relative max-w-2xl mx-auto">
      <div className="absolute inset-y-0 start-0 flex items-center ps-4 pointer-events-none">
        <SearchIcon />
      </div>
      <input
        type="search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="اكتب اسمك هنا… مثال: نورة"
        aria-label="ابحث عن معنى اسم"
        autoComplete="off"
        className="w-full p-4 ps-12 text-lg text-[#073642] bg-white border-2 border-[#eee8d5] rounded-full focus:ring-[#b58900] focus:border-[#b58900] transition-colors duration-300"
      />
    </div>
  );
};
