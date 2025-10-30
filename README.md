# JSON Tree Visualizer

An interactive web application that visualizes JSON data as a hierarchical tree structure with powerful search and highlighting functionality.

![JSON Tree Visualizer](https://img.shields.io/badge/React-18.2.0-blue) ![React Flow](https://img.shields.io/badge/React%20Flow-11.10.4-green) ![License](https://img.shields.io/badge/license-MIT-orange)

## Features

### Core Features
- **JSON Input & Parsing**: Paste or type JSON data with real-time validation
- **Tree Visualization**: Hierarchical node tree using React Flow library
- **Smart Search**: Search by JSON path (e.g., `$.user.address.city`, `items[0].name`)
- **Node Highlighting**: Automatically highlights and centers matching nodes
- **Color-Coded Nodes**:
  - 🔵 Blue for Objects
  - 🟢 Green for Arrays  
  - 🟠 Orange for Primitives

### Interactive Features
- **Zoom Controls**: Zoom In, Zoom Out, and Fit View buttons
- **Pan & Drag**: Click and drag to navigate the canvas
- **Hover Information**: Display node path, value, and type on hover
- **Copy Path**: Click any node to copy its JSON path to clipboard
- **Download Image**: Export the tree as a PNG image
- **Dark/Light Mode**: Toggle between themes
- **Mini Map**: Navigate large trees easily
- **Clear/Reset**: Clear input and tree with one click
- **Responsive Design**: Mobile-friendly layout (stacks vertically below 1000px)

## Tech Stack

- **Framework**: React 18.2
- **Visualization**: React Flow 11.10
- **Styling**: Tailwind CSS 3.3
- **Icons**: Lucide React
- **Build Tool**: Vite 5.0
- **Image Export**: html-to-image
- **State Management**: React Context API

## Architecture Highlights

### Theme Management with Context API
The application uses React Context API for global theme management:

- **ThemeProvider**: Wraps the entire application in `main.jsx`
- **useTheme Hook**: Provides `darkMode` state and `toggleDarkMode` function to any component
- **LocalStorage Persistence**: Theme preference is saved and restored across sessions
- **System Preference Detection**: Automatically detects user's system theme preference on first load
- **No Prop Drilling**: Avoids passing theme props through multiple component levels

```javascript
// Usage in any component
import { useTheme } from './context/ThemeContext';

function MyComponent() {
  const { darkMode, toggleDarkMode } = useTheme();
  // Use darkMode state and toggleDarkMode function
}
```

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd json-tree-visualizer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

### Basic Usage

1. **Enter JSON Data**: 
   - Type or paste your JSON in the left panel
   - Click "Load Sample" to see an example
   - Press Ctrl+Enter or click "Visualize Tree" to generate the tree

2. **Search for Nodes**:
   - Enter a JSON path in the search bar (e.g., `$.user.name` or `items[0].price`)
   - Press Enter or click "Search"
   - The matching node will be highlighted and centered

3. **Interact with Nodes**:
   - Click any node to copy its full JSON path
   - Hover over controls to see tooltips
   - Use the mini-map to navigate large trees

### Search Path Examples

```
$.user.address.city          # Access nested object property
$.items[0].name              # Access array element property
$.metadata.tags[1]           # Access array element
user.email                   # Simplified path ($ is optional)
```

## Project Structure

```
json-tree-visualizer/
├── src/
│   ├── components/
│   │   ├── JsonInput.jsx       # JSON input component
│   │   ├── SearchBar.jsx       # Search functionality
│   │   └── TreeVisualizer.jsx  # React Flow tree visualization
│   ├── context/
│   │   └── ThemeContext.jsx    # Theme context provider (dark/light mode)
│   ├── utils/
│   │   └── jsonToTree.js       # JSON to nodes/edges conversion
│   ├── App.jsx                 # Main application component
│   ├── main.jsx                # Application entry point
│   └── index.css               # Global styles
├── public/                     # Static assets
├── index.html                  # HTML entry point
├── package.json                # Dependencies
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── README.md                   # This file
```

## Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory.

## Deployment

### Deploy to Netlify

1. Push your code to GitHub
2. Connect your repository to Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to GitHub Pages

1. Update `vite.config.js` with your base path:
```js
export default defineConfig({
  plugins: [react()],
  base: '/your-repo-name/',
})
```

2. Build and deploy:
```bash
npm run build
# Copy dist folder to gh-pages branch
```

## Features Implemented

### Mandatory
- ✅ JSON input with validation
- ✅ Tree visualization using React Flow
- ✅ Different colors for different node types
- ✅ Search by JSON path with highlighting
- ✅ Pan view to matched node

### Optional (Bonus)
- ✅ Dark/Light mode toggle
- ✅ Clear/Reset button
- ✅ Copy JSON path on node click
- ✅ Download tree as image
- ✅ Zoom controls (In/Out/Fit View)
- ✅ Pan by dragging canvas
- ✅ Mini-map for navigation
- ✅ Responsive design
- ✅ Modern UI with Tailwind CSS

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- React Flow for the amazing visualization library
- Tailwind CSS for the utility-first CSS framework
- Lucide React for beautiful icons

---

**Made with ❤️ using React and React Flow**





