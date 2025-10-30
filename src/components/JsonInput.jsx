import { useState, useCallback, memo } from 'react';
import { Play } from 'lucide-react';

const SAMPLE_JSON = `{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "zipcode": "10001"
    },
    "isActive": true
  },
  "items": [
    {
      "id": 101,
      "name": "Laptop",
      "price": 999.99
    },
    {
      "id": 102,
      "name": "Mouse",
      "price": 29.99
    }
  ],
  "metadata": {
    "version": "1.0",
    "timestamp": "2024-01-15T10:30:00Z",
    "tags": ["electronics", "office"]
  }
}`;

const JsonInput = memo(function JsonInput({ onSubmit, onError }) {
  const [jsonText, setJsonText] = useState('');

  const handleSubmit = useCallback(() => {
    const trimmedText = jsonText.trim();
    
    if (!trimmedText) {
      onError('Please enter JSON data');
      return;
    }

    try {
      const parsed = JSON.parse(trimmedText);
      
      // Validate that parsed result is an object or array
      if (parsed === null || (typeof parsed !== 'object' && !Array.isArray(parsed))) {
        onError('JSON must be an object or array');
        return;
      }
      
      onSubmit(parsed);
    } catch (err) {
      onError(`Invalid JSON: ${err.message}`);
    }
  }, [jsonText, onSubmit, onError]);

  const handleLoadSample = useCallback(() => {
    setJsonText(SAMPLE_JSON);
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const handleTextChange = useCallback((e) => {
    setJsonText(e.target.value);
  }, []);

  return (
    <div className="flex flex-col h-full p-3 lg:p-4">
      <div className="flex items-center justify-between mb-2 lg:mb-3">
        <h2 className="text-base lg:text-lg font-semibold text-gray-800 dark:text-gray-200">JSON Input</h2>
        <button
          onClick={handleLoadSample}
          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium underline"
        >
          Load Sample
        </button>
      </div>
      
      <textarea
        value={jsonText}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder={SAMPLE_JSON}
        aria-label="JSON input field"
        className="flex-1 p-2 lg:p-3 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-xs lg:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600"
      />
      
      <div className="mt-3 lg:mt-4">
        <button
          onClick={handleSubmit}
          className="w-full flex items-center justify-center gap-1.5 lg:gap-2 px-3 py-2 lg:px-4 lg:py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm lg:text-base font-semibold rounded-lg transition-all shadow-md hover:shadow-lg"
        >
          <Play size={16} className="lg:w-[18px] lg:h-[18px]" fill="currentColor" />
          Visualize Tree
        </button>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
          Press Ctrl+Enter to visualize
        </p>
      </div>
    </div>
  );
});

export default JsonInput;
