import React, { useEffect, useState } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { setAuthToken } from './api'
import Home from './components/Home.jsx'
import SignUp from './components/E1_1_SignUp.jsx'
import OAuthLogin from './components/E1_2_OAuthLogin.jsx'
import OTPLogin from './components/E1_3_OTPLogin.jsx'
import RBAC from './components/E1_4_RBAC.jsx'
import LinkAccounts from './components/E2_1_LinkAccounts.jsx'
import DashboardSync from './components/E2_2_DashboardSync.jsx'
import ConnectivityAlert from './components/E2_3_ConnectivityAlert.jsx'
import PostComposer from './components/E3_1_PostComposer.jsx'
import PostList from './components/E3_2_PostList.jsx'
import RetryPolicy from './components/E3_3_RetryPolicy.jsx'
import EngagementFeed from './components/E4_1_EngagementFeed.jsx'
import UnifiedInbox from './components/E4_2_UnifiedInbox.jsx'
import ReplyBox from './components/E4_3_ReplyBox.jsx'
import Analytics from './components/E5_1_Analytics.jsx'
import ExportReports from './components/E5_2_ExportReports.jsx'
import PrivacyNotice from './components/E6_2_PrivacyNotice.jsx'
import LockoutStatus from './components/E6_3_LockoutStatus.jsx'
import SecurityLogViewer from './components/E6_4_SecurityLogViewer.jsx'
import PerformanceHint from './components/E7_1_PerformanceHint.jsx'
import ResponsiveLayout from './components/E7_3_ResponsiveLayout.jsx'
import PlatformFacebook, { PlatformInstagram, PlatformX } from './components/PlatformFacebook.jsx'

export const AuthContext = React.createContext()

export default function App () {
  const [token, setToken] = useState('')
  const [role, setRole] = useState('editor')

  // Persist token and configure axios
  useEffect(() => {
    const t = localStorage.getItem('auth_token')
    if (t) { setToken(t); setAuthToken(t) }
  }, [])
  useEffect(() => { setAuthToken(token) }, [token])

  const logout = () => { setToken(''); localStorage.removeItem('auth_token'); setAuthToken('') }

  return (
    <AuthContext.Provider value={{ token, setToken, role, setRole }}>
      <nav className="nav">
        <div className="brand">SMM</div>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/posts/compose">Compose</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/platform/facebook">Facebook</Link>
        <Link to="/platform/instagram">Instagram</Link>
        <Link to="/platform/x">X</Link>
        <div className="spacer" />
        {!token ? (
          <>
            <Link to="/auth/signup">SignUp</Link>
            <Link to="/auth/login">Login</Link>
            <Link to="/auth/oauth">OAuth</Link>
          </>
        ) : (
          <button className="btn sm" onClick={logout}>Logout</button>
        )}
      </nav>
      <div className="container">
        <ResponsiveLayout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<DashboardSync />} />
            <Route path="/auth/signup" element={<SignUp />} />
            <Route path="/auth/oauth" element={<OAuthLogin />} />
            <Route path="/auth/login" element={<OTPLogin />} />
            <Route path="/auth/rbac" element={<RBAC />} />
            <Route path="/accounts/link" element={<LinkAccounts />} />
            <Route path="/accounts/status" element={<ConnectivityAlert />} />
            <Route path="/posts/compose" element={<PostComposer />} />
            <Route path="/posts/list" element={<PostList />} />
            <Route path="/posts/retry" element={<RetryPolicy />} />
            <Route path="/engagement" element={<EngagementFeed />} />
            <Route path="/inbox" element={<UnifiedInbox />} />
            <Route path="/reply" element={<ReplyBox />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/reports" element={<ExportReports />} />
            <Route path="/platform/facebook" element={<PlatformFacebook />} />
            <Route path="/platform/instagram" element={<PlatformInstagram />} />
            <Route path="/platform/x" element={<PlatformX />} />
            <Route path="/security/privacy" element={<PrivacyNotice />} />
            <Route path="/security/lockout" element={<LockoutStatus />} />
            <Route path="/security/logs" element={<SecurityLogViewer />} />
            <Route path="/perf" element={<PerformanceHint />} />
          </Routes>
        </ResponsiveLayout>
      </div>
    </AuthContext.Provider>
  )
}
