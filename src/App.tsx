import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import 'antd/dist/reset.css'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Goods from './pages/Goods'
import Warehouse from './pages/Warehouse'
import Inbound from './pages/Inbound'
import NewInbound from './pages/Inbound/NewInbound'
import Outbound from './pages/Outbound'
import NewOutbound from './pages/Outbound/NewOutbound'
import Inventory from './pages/Inventory'
import Reports from './pages/Reports'

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1a237e',
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="goods" element={<Goods />} />
            <Route path="warehouse" element={<Warehouse />} />
            <Route path="inbound" element={<Inbound />} />
            <Route path="inbound/new" element={<NewInbound />} />
            <Route path="outbound" element={<Outbound />} />
            <Route path="outbound/new" element={<NewOutbound />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  )
}