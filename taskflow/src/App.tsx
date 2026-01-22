import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Board } from './components/Board';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
        <Header />
        <Board />
      </div>
    </ThemeProvider>
  );
}

export default App;
