import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './ThemeContext';
import Layout from './Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Dataset from './pages/Dataset';
import Training from './pages/Training';
import Prediction from './pages/Prediction';
import History from './pages/History';
import About from './pages/About';
import Settings from './pages/Settings';

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="dataset" element={<Dataset />} />
          <Route path="training" element={<Training />} />
          <Route path="prediction" element={<Prediction />} />
          <Route path="history" element={<History />} />
          <Route path="about" element={<About />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
