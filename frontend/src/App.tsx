import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Login from './pages/Login'
import Layout from './components/Layout'
import Experiments from './pages/Experiments'
import ExperimentDetail from './pages/ExperimentDetail'
import Toxicity from './pages/Toxicity'
import Realtime from './pages/Realtime'
import Reports from './pages/Reports'
import Users from './pages/Users'
import Audit from './pages/Audit'

const PrivateRoute = () => {
    const token = localStorage.getItem('token');
    return token ? <Outlet /> : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<PrivateRoute />}>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Navigate to="/experiments" replace />} />
                    <Route path="experiments" element={<Experiments />} />
                    <Route path="experiments/:id" element={<ExperimentDetail />} />
                    <Route path="toxicity" element={<Toxicity />} />
                    <Route path="realtime" element={<Realtime />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="users" element={<Users />} />
                    <Route path="audit" element={<Audit />} />
                </Route>
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    )
}

export default App
