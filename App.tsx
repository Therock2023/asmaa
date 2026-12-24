import React, { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchBar } from './components/SearchBar';
import { NameCard } from './components/NameCard';
import { namesData } from './data/names';

type GenderFilter = 'الكل' | 'ذكر' | 'أنثى';

const PAGE_SIZE = 40;

const genderFilters: { value: GenderFilter; label: string }[] = [
  { value: 'الكل', label: 'الكل' },
  { value: 'ذكر', label: 'ذكور' },
  { value: 'أنثى', label: 'إناث' },
];

/**
 * تطبيع النص العربي للبحث:
 * - إزالة التشكيل والتطويل والمسافات
 * - توحيد صور الهمزة والألف: إ / أ / آ ← ا
 * - توحيد ة ← ه، ى ← ي، ؤ ← و، ئ ← ي
 * بهذا يجد البحث عن «ابراهيم» اسم «إبراهيم»،
 * و«فاطمه» تجد «فاطمة»، و«عبد الله» تجد «عبدالله».
 */
const normalizeArabic = (str: string): string =>
  str
    .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, '')
    .toLowerCase();

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('الكل');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const featuredName = namesData[0];

  const normalizedSearch = normalizeArabic(searchTerm);
  const isSearching = normalizedSearch.length > 0;

  const genderPool = useMemo(
    () =>
      genderFilter === 'الكل'
        ? namesData
        : namesData.filter((nameInfo) => nameInfo.gender === genderFilter),
    [genderFilter],
  );

  const filteredNames = useMemo(() => {
    if (!normalizedSearch) {
      return genderPool;
    }

    const rank = (normalizedName: string): number => {
      if (normalizedName === normalizedSearch) return 0; // مطابقة تامة
      if (normalizedName.startsWith(normalizedSearch)) return 1; // يبدأ بالبحث
      return 2; // يحتوي البحث
    };

    return genderPool
      .map((nameInfo, index) => ({
        nameInfo,
        index,
        normalizedName: normalizeArabic(nameInfo.name),
      }))
      .filter(({ normalizedName }) => normalizedName.includes(normalizedSearch))
      .sort(
        (a, b) =>
          rank(a.normalizedName) - rank(b.normalizedName) || a.index - b.index,
      )
      .map(({ nameInfo }) => nameInfo);
  }, [genderPool, normalizedSearch]);

  // اقتراحات عند عدم وجود نتائج: أسماء تبدأ بالحرف الأول نفسه من البحث
  const suggestions = useMemo(() => {
    if (!isSearching || filteredNames.length > 0) {
      return [];
    }
    const firstLetter = normalizedSearch[0];
    return genderPool
      .filter((nameInfo) => normalizeArabic(nameInfo.name).startsWith(firstLetter))
      .slice(0, 8);
  }, [isSearching, filteredNames.length, normalizedSearch, genderPool]);

  const visibleNames = isSearching
    ? filteredNames
    : filteredNames.slice(0, visibleCount);
  const hasMore = !isSearching && visibleCount < filteredNames.length;

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setVisibleCount(PAGE_SIZE);
  };

  const handleGenderFilterChange = (filter: GenderFilter) => {
    setGenderFilter(filter);
    setVisibleCount(PAGE_SIZE);
  };

  // كل اسم رابط إلى صفحته المستقلة /name/<slug>/
  const nameLinkClass =
    'block p-4 rounded-lg transition-all duration-300 text-center text-lg font-semibold no-underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#b58900] bg-[#eee8d5] text-[#657b83] hover:bg-[#d3cbb7] hover:shadow-md';

  return (
    <div className="bg-[#fdf6e3] min-h-screen text-[#073642] flex flex-col">
      <Header />
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <section className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-[#586e75] mb-4">
            اكتشف معنى اسمك
          </h1>
          <p className="text-lg md:text-xl text-[#657b83]">
            موسوعة معاني الأسماء العربية — معاني وأصول {namesData.length} اسمًا
            للذكور والإناث
          </p>
        </section>

        <section className="mb-12">
          <SearchBar searchTerm={searchTerm} setSearchTerm={handleSearchChange} />
        </section>

        <a
          href={`/name/${featuredName.slug}/`}
          className="block no-underline"
          aria-label={`معنى اسم ${featuredName.name}`}
        >
          <NameCard nameInfo={featuredName} />
        </a>

        <section>
          <h2 className="text-3xl font-bold text-center text-[#586e75] mb-4">
            {isSearching ? `نتائج البحث عن "${searchTerm.trim()}"` : 'تصفح الأسماء'}
          </h2>

          {isSearching && (
            <p className="text-center text-[#657b83] mb-6" aria-live="polite">
              عدد النتائج: {filteredNames.length}
            </p>
          )}

          <div
            className="flex justify-center gap-2 mb-8"
            role="group"
            aria-label="تصفية الأسماء حسب الجنس"
          >
            {genderFilters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => handleGenderFilterChange(value)}
                aria-pressed={genderFilter === value}
                className={`px-5 py-2 rounded-full text-base font-semibold transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#b58900] ${
                  genderFilter === value
                    ? 'bg-[#b58900] text-white shadow-md'
                    : 'bg-[#eee8d5] text-[#657b83] hover:bg-[#d3cbb7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {visibleNames.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {visibleNames.map((nameInfo) => (
                  <a
                    key={nameInfo.name}
                    href={`/name/${nameInfo.slug}/`}
                    className={nameLinkClass}
                  >
                    {nameInfo.name}
                  </a>
                ))}
              </div>

              {!isSearching && (
                <p className="text-center text-[#657b83] mt-6">
                  عرض {visibleNames.length} من {filteredNames.length} اسمًا
                </p>
              )}

              {hasMore && (
                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    className="px-8 py-3 rounded-full bg-[#b58900] text-white text-lg font-semibold shadow-md transition-all duration-300 hover:opacity-90 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#b58900]"
                  >
                    عرض المزيد
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center bg-[#eee8d5] p-8 rounded-lg">
              <p className="text-lg text-[#657b83]">
                لم نجد اسم «{searchTerm.trim()}» في قاعدة بياناتنا بعد، لكننا
                نضيف أسماء جديدة باستمرار. جرّب كتابة الاسم بصورة أخرى، أو
                تصفّح أحد هذه الأسماء القريبة:
              </p>
              {suggestions.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3 mt-6">
                  {suggestions.map((nameInfo) => (
                    <a
                      key={nameInfo.name}
                      href={`/name/${nameInfo.slug}/`}
                      className={nameLinkClass}
                    >
                      {nameInfo.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <nav
          className="mt-16 flex flex-wrap justify-center gap-3"
          aria-label="تصفح الأسماء حسب التصنيف"
        >
          <a
            href="/names/"
            className="px-6 py-3 rounded-full bg-[#eee8d5] text-[#657b83] text-lg font-semibold no-underline transition-all duration-300 hover:bg-[#d3cbb7] hover:shadow-md"
          >
            كل الأسماء
          </a>
          <a
            href="/boys/"
            className="px-6 py-3 rounded-full bg-[#eee8d5] text-[#657b83] text-lg font-semibold no-underline transition-all duration-300 hover:bg-[#d3cbb7] hover:shadow-md"
          >
            أسماء أولاد
          </a>
          <a
            href="/girls/"
            className="px-6 py-3 rounded-full bg-[#eee8d5] text-[#657b83] text-lg font-semibold no-underline transition-all duration-300 hover:bg-[#d3cbb7] hover:shadow-md"
          >
            أسماء بنات
          </a>
        </nav>
      </main>
      <Footer />
    </div>
  );
};

export default App;
