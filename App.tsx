
import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchBar } from './components/SearchBar';
import { NameCard } from './components/NameCard';
import { namesData } from './data/names';
import type { NameInfo } from './types';

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedName, setSelectedName] = useState<NameInfo | null>(namesData[0]);

  const filteredNames = useMemo(() => {
    if (!searchTerm) {
      return namesData;
    }
    // A simple diacritic-insensitive search by removing tatweel and other common marks
    const normalize = (str: string) => str.replace(/[\u0640\u064B-\u0652]/g, "");
    const normalizedSearchTerm = normalize(searchTerm.trim());

    return namesData.filter(nameInfo =>
      normalize(nameInfo.name).includes(normalizedSearchTerm)
    );
  }, [searchTerm]);

  const handleNameSelect = (nameInfo: NameInfo) => {
    setSelectedName(nameInfo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#fdf6e3] min-h-screen text-[#073642] flex flex-col">
      <Header />
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <section className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-[#586e75] mb-4">
            موسوعة معاني الأسماء
          </h1>
          <p className="text-lg md:text-xl text-[#657b83]">
            اكتشف القصص والمعاني العريقة وراء الأسماء العربية
          </p>
        </section>

        {selectedName && <NameCard nameInfo={selectedName} />}

        <section className="my-12">
          <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </section>

        <section>
          <h2 className="text-3xl font-bold text-center text-[#586e75] mb-8">
            {searchTerm ? `نتائج البحث عن "${searchTerm}"` : 'تصفح الأسماء'}
          </h2>
          {filteredNames.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredNames.map(nameInfo => (
                <button
                  key={nameInfo.name}
                  onClick={() => handleNameSelect(nameInfo)}
                  className={`p-4 rounded-lg transition-all duration-300 text-center text-lg font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#b58900] ${
                    selectedName?.name === nameInfo.name
                      ? 'bg-[#b58900] text-white shadow-lg scale-105'
                      : 'bg-[#eee8d5] text-[#657b83] hover:bg-[#d3cbb7] hover:shadow-md'
                  }`}
                >
                  {nameInfo.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-center text-lg text-[#657b83] bg-[#eee8d5] p-8 rounded-lg">
              لم يتم العثور على أسماء تطابق بحثك. حاول البحث بكلمة أخرى.
            </p>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default App;
