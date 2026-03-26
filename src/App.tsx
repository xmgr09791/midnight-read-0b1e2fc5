import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import UserDashboard from "./pages/UserDashboard";
import UserCourses from "./pages/UserCourses";
import CoursePlayer from "./pages/CoursePlayer";
import UserOrders from "./pages/UserOrders";
import UserPartner from "./pages/UserPartner";
import UserSettings from "./pages/UserSettings";
import PartnerDashboard from "./pages/PartnerDashboard";
import PartnerProducts from "./pages/PartnerProducts";
import PartnerAnalytics from "./pages/PartnerAnalytics";
import PartnerEarnings from "./pages/PartnerEarnings";
import PartnerSettings from "./pages/PartnerSettings";
import PartnerProgram from "./pages/PartnerProgram";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminUsers from "./pages/AdminUsers";
import AdminCommissions from "./pages/AdminCommissions";
import AdminApplications from "./pages/AdminApplications";
import AdminSecurity from "./pages/AdminSecurity";
import AdminSettings from "./pages/AdminSettings";
import AdminOTP from "./pages/AdminOTP";
import AdminPurchaseHistory from "./pages/AdminPurchaseHistory";
import AdminLandingTemplate from "./pages/AdminLandingTemplate";
import UserPurchaseHistory from "./pages/UserPurchaseHistory";
import NotFound from "./pages/NotFound";
import TermsConditions from "./pages/TermsConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";
import ContactUs from "./pages/ContactUs";
import AffiliateLanding from "./pages/AffiliateLanding";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/p/:productId" element={<AffiliateLanding />} />
            {/* User Dashboard - Protected */}
            <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/courses" element={<ProtectedRoute><UserCourses /></ProtectedRoute>} />
            <Route path="/dashboard/course/:courseId" element={<ProtectedRoute><CoursePlayer /></ProtectedRoute>} />
            <Route path="/dashboard/orders" element={<ProtectedRoute><UserOrders /></ProtectedRoute>} />
            <Route path="/dashboard/partner" element={<ProtectedRoute><UserPartner /></ProtectedRoute>} />
            <Route path="/dashboard/purchases" element={<ProtectedRoute><UserPurchaseHistory /></ProtectedRoute>} />
            <Route path="/dashboard/settings" element={<ProtectedRoute><UserSettings /></ProtectedRoute>} />
            {/* Partner Dashboard - Inside User Dashboard (requires moderator role) */}
            <Route path="/dashboard/partner/overview" element={<ProtectedRoute requiredRole="moderator"><PartnerDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/partner/products" element={<ProtectedRoute requiredRole="moderator"><PartnerProducts /></ProtectedRoute>} />
            <Route path="/dashboard/partner/analytics" element={<ProtectedRoute requiredRole="moderator"><PartnerAnalytics /></ProtectedRoute>} />
            <Route path="/dashboard/partner/earnings" element={<ProtectedRoute requiredRole="moderator"><PartnerEarnings /></ProtectedRoute>} />
            <Route path="/dashboard/partner/settings" element={<ProtectedRoute requiredRole="moderator"><PartnerSettings /></ProtectedRoute>} />
            {/* Legacy partner routes - redirect */}
            <Route path="/partner" element={<PartnerProgram />} />
            <Route path="/partner/login" element={<Navigate to="/login" replace />} />
            <Route path="/partner/dashboard" element={<Navigate to="/dashboard/partner/overview" replace />} />
            <Route path="/partner/dashboard/*" element={<Navigate to="/dashboard/partner/overview" replace />} />
            {/* Admin Dashboard - Protected + Admin Role */}
            <Route path="/admin/verify" element={<ProtectedRoute requiredRole="admin"><AdminOTP /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute requiredRole="admin"><AdminProducts /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute requiredRole="admin"><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/commissions" element={<ProtectedRoute requiredRole="admin"><AdminCommissions /></ProtectedRoute>} />
            <Route path="/admin/applications" element={<ProtectedRoute requiredRole="admin"><AdminApplications /></ProtectedRoute>} />
            <Route path="/admin/landing-template" element={<ProtectedRoute requiredRole="admin"><AdminLandingTemplate /></ProtectedRoute>} />
            <Route path="/admin/security" element={<ProtectedRoute requiredRole="admin"><AdminSecurity /></ProtectedRoute>} />
            <Route path="/admin/purchases" element={<ProtectedRoute requiredRole="admin"><AdminPurchaseHistory /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute requiredRole="admin"><AdminSettings /></ProtectedRoute>} />
            {/* Legal Pages */}
            <Route path="/terms" element={<TermsConditions />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
