import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ReportIssue from './pages/ReportIssue';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import AIAssistant from './pages/AIAssistant';

function App() {

  return (

    <BrowserRouter>

      <Routes>
        

        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />

      </Routes>

    </BrowserRouter>

  );
}

export default App;