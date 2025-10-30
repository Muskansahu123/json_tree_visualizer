import { useState, useCallback, useMemo, memo } from 'react';
import { Search, CheckCircle, XCircle } from 'lucide-react';

const SearchBar = memo(function SearchBar({ onSearch, searchMessage }) {
  const [searchText, setSearchText] = useState('');

  const handleSearch = useCallback(() => {
    if (searchText.trim()) {
      onSearch(searchText);
    }
  }, [onSearch, searchText]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }, [handleSearch]);

  const handleInputChange = useCallback((e) => {
    setSearchText(e.target.value);
  }, []);

  // Memoize message styling
  const isSuccess = useMemo(() => 
    searchMessage && searchMessage.includes('found') && !searchMessage.includes('No'),
    [searchMessage]
  );

  const messageStyles = useMemo(() => 
    isSuccess
      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
      : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400',
    [isSuccess]
  );

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
      <div className="flex-1 relative">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <Search size={18} className="text-gray-400" aria-hidden="true" />
        </div>
        <input
          type="text"
          value={searchText}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Search by path (e.g., $.user.name)"
          aria-label="JSON path search"
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 text-sm"
        />
      </div>
      <button
        onClick={handleSearch}
        disabled={!searchText.trim()}
        className="px-3 py-2 lg:px-5 lg:py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm lg:text-base font-medium rounded-md lg:rounded-lg transition-colors whitespace-nowrap"
        aria-label="Search JSON tree"
      >
        Search
      </button>
      {searchMessage && (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${messageStyles}`} role="alert">
          {isSuccess ? (
            <CheckCircle size={18} aria-hidden="true" />
          ) : (
            <XCircle size={18} aria-hidden="true" />
          )}
          <span className="text-sm font-medium">{searchMessage}</span>
        </div>
      )}
    </div>
  );
});

export default SearchBar;
