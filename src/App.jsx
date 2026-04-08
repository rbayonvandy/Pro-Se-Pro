import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import FactBuilder from './pages/FactBuilder'
import PromptBuilder from './pages/PromptBuilder'
import RedFlagChecker from './pages/RedFlagChecker'
import CourtPacket from './pages/CourtPacket'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/fact-builder" element={<FactBuilder />} />
          <Route path="/prompt-builder" element={<PromptBuilder />} />
          <Route path="/red-flag-checker" element={<RedFlagChecker />} />
          <Route path="/court-packet" element={<CourtPacket />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
