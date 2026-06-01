import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Tenant / Public
import LoginPage from './pages/login.jsx'
import RegisterPage from './pages/register.jsx'
import ResetPasswordPage from './pages/reset.jsx'

// Admin
import AdminLogin from './pages/adminlogin.jsx'
import AdminRegister from './pages/adminregister.jsx'
import AdminResetPage from './pages/adminreset.jsx'
import AdminDashboard from './pages/admindashboard.jsx'
import ReportsAnalytics from './pages/reportsanalysis.jsx'
import AdminTickets from './pages/admintickets.jsx'
import AdminEmergency from './pages/adminemergency.jsx'
import AdminProperties from './pages/adminproperties.jsx'
import AdminContractors from './pages/admincontractors.jsx'
import AdminTenants from './pages/admintenants.jsx'
import AdminUnits from './pages/adminunits.jsx'

// Tenant — each tab is now its own page
import TenantDashboard from './pages/tenantdashboard.jsx'
import TenantTickets   from './pages/tenanttickets.jsx'
import TenantMessages  from './pages/tenantmessages.jsx'
import TenantSubmit    from './pages/tenantsubmit.jsx'
import TenantProfile   from './pages/tenantprofile.jsx'
import TicketSubmissionForm from './pages/ticketsubmissionform.jsx'
// Contractor
import ContractorDashboard from './pages/contractordashboard.jsx'
import ContractorJobs      from './pages/Contractorjobs.jsx'
import ContractorProfile   from './pages/Contractorprofile.jsx'
import AdminRoutingRules from './pages/adminroutingrules.jsx'
import AdminAssignTickets from './pages/adminassigntickets.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>

        {/* ── Public / Tenant Auth ── */}
        <Route path="/"         element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset"    element={<ResetPasswordPage />} />

        {/* ── Admin Auth ── */}
        <Route path="/admin"          element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/reset"    element={<AdminResetPage />} />

        {/* ── Admin Protected ── */}
        <Route path="/admin/dashboard"   element={<AdminDashboard />} />
        <Route path="/admin/reports"     element={<ReportsAnalytics />} />
        <Route path='/admin/assigntickets' element={<AdminAssignTickets/>}/>
        <Route path="/admin/unit"        element={<AdminUnits />} />
        <Route path="/admin/tickets"     element={<AdminTickets />} />
        <Route path="/admin/emergency"   element={<AdminEmergency />} />
        <Route path="/admin/properties"  element={<AdminProperties />} />
        <Route path="/admin/contractors" element={<AdminContractors />} />
        <Route path="/admin/tenants"     element={<AdminTenants />} />

        <Route path="/admin/routing-rules" element={<AdminRoutingRules />} />
        {/* ── Tenant Portal — each tab is its own page ── */}
        <Route path="/tenant"               element={<TenantDashboard />} />
        <Route path="/tenant/tickets"       element={<TenantTickets />} />
        <Route path="/tenant/messages"      element={<TenantMessages />} />
        <Route path="/tenant/submit"        element={<TenantSubmit />} />
        <Route path="/tenant/profile"       element={<TenantProfile />} />
        <Route path="/tenant/ticket-submit" element={<TicketSubmissionForm />} />

        {/* ── Contractor Protected ── */}
        <Route path="/contractor"           element={<ContractorDashboard />} />
<Route path="/contractor/jobs"      element={<ContractorJobs />} />
<Route path="/contractor/active"    element={<ContractorJobs />} />   {/* reuse with filter */}
<Route path="/contractor/completed" element={<ContractorJobs />} />
<Route path="/contractor/profile"   element={<ContractorProfile />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)