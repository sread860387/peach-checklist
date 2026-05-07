import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ProductionInfoPage } from './pages/ProductionInfoPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { DepartmentPage } from './pages/DepartmentPage';
import { ExportPage } from './pages/ExportPage';

function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/production-info" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/production-info" element={<ProductionInfoPage />} />
          <Route path="/checklist" element={<ChecklistPage />} />
          <Route path="/department/:departmentName" element={<DepartmentPage />} />
          <Route path="/export" element={<ExportPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
