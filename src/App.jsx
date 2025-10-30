import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Moon, Sun, Trash2 } from 'lucide-react';
import { useTheme } from './context/ThemeContext';
import JsonInput from './components/JsonInput';
import TreeVisualizer from './components/TreeVisualizer';
import SearchBar from './components/SearchBar';

function App() {
  const { darkMode, toggleDarkMode } = useTheme();
  const [jsonData, setJsonData] = useState(null);
  const [error, setError] = useState('');
  const [searchPath, setSearchPath] = useState('');
  const [searchMessage, setSearchMessage] = useState('');
  const messageTimeoutRef = useRef(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  const handleJsonSubmit = useCallback((data) => {
    setJsonData(data);
    setError('');
    setSearchMessage('');
  }, []);

  const handleError = useCallback((errorMsg) => {
    setError(errorMsg);
    setJsonData(null);
  }, []);

  const handleSearch = useCallback((path) => {
    setSearchPath(path);
  }, []);

  const handleNodeHighlight = useCallback((nodeId, found) => {
    setSearchMessage(found ? 'Match found!' : 'No match found');
    
    // Clear existing timeout
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    
    // Set new timeout only for success messages
    if (found) {
      messageTimeoutRef.current = setTimeout(() => {
        setSearchMessage('');
        messageTimeoutRef.current = null;
      }, 3000);
    }
  }, []);

  const handleClear = useCallback(() => {
    setJsonData(null);
    setError('');
    setSearchPath('');
    setSearchMessage('');
    
    // Clear any pending message timeout
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
      messageTimeoutRef.current = null;
    }
  }, []);

  // Memoize icon components for header
  const themeIcon = useMemo(() => (
    darkMode ? <Sun size={18} className="lg:w-5 lg:h-5" /> : <Moon size={18} className="lg:w-5 lg:h-5" />
  ), [darkMode]);

  return (
    <div className={`h-screen flex flex-col ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-3 lg:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl lg:text-3xl font-bold truncate">JSON Tree Visualizer</h1>
              <p className="text-blue-100 text-xs lg:text-sm mt-1 hidden sm:block">Visualize and explore your JSON data</p>
            </div>
            <div className="flex gap-2 lg:gap-3 flex-shrink-0">
              <button
                onClick={handleClear}
                className="flex items-center gap-1 lg:gap-2 px-2 lg:px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm lg:text-base"
                title="Clear all"
              >
                <Trash2 size={16} className="lg:w-[18px] lg:h-[18px]" />
                <span className="hidden sm:inline">Clear</span>
              </button>
              <button
                onClick={toggleDarkMode}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                title={darkMode ? 'Light mode' : 'Dark mode'}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {themeIcon}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-gray-50 dark:bg-gray-900">
        {/* Left Panel - JSON Input */}
        <div className="w-full lg:w-96  lg:h-auto border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col">
          <JsonInput onSubmit={handleJsonSubmit} onError={handleError} />
          {error && (
            <div className="mx-4 mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Right Panel - Visualization */}
        <div className="flex-1 flex flex-col ">
          {jsonData && (
            <>
              <div className="p-3 lg:p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
                <SearchBar 
                  onSearch={handleSearch}
                  searchMessage={searchMessage}
                />
              </div>
              <div className="flex-1 relative">
                <TreeVisualizer
                  data={jsonData}
                  searchPath={searchPath}
                  onNodeHighlight={handleNodeHighlight}
                />
              </div>
            </>
          )}
          {!jsonData && !error && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-400 dark:text-gray-500">
                <svg className="w-24 h-24 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <p className="text-xl font-semibold mb-2">No JSON data to visualize</p>
                <p className="text-sm">Paste your JSON in the left panel and click "Visualize Tree"</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
