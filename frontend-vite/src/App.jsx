import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AdminLayout, CustomerLayout } from "./components";
import { useAuth } from "./context";
import {
  AdminCancellationsPage,
  AdminDashboardPage,
  AdminFoodsPage,
  AdminOrdersPage,
} from "./pages/adminPages";
import {
  CancellationsPage,
  CartPage,
  CheckoutPage,
  FoodDetailPage,
  HomePage,
  LoginPage,
  OrderDetailPage,
  OrdersPage,
  RegisterPage,
} from "./pages/customerPages";

function RequireRole({ role, children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();
  if (authLoading) return <div className="site-container page-content loading-state">Restoring your session...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={user.role === "ADMIN" ? "/admin" : "/menu"} replace />;
  return children;
}

function CustomerRoute({ children, role = "CUSTOMER" }) {
  return <RequireRole role={role}><CustomerLayout>{children}</CustomerLayout></RequireRole>;
}

function AdminRoute({ children }) {
  return <RequireRole role="ADMIN"><AdminLayout>{children}</AdminLayout></RequireRole>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
      <Route path="/menu" element={<CustomerLayout><HomePage /></CustomerLayout>} />
      <Route path="/food/:id" element={<CustomerLayout><FoodDetailPage /></CustomerLayout>} />
      <Route path="/login" element={<CustomerLayout><LoginPage /></CustomerLayout>} />
      <Route path="/register" element={<CustomerLayout><RegisterPage /></CustomerLayout>} />
      <Route path="/cart" element={<CustomerLayout><CartPage /></CustomerLayout>} />
      <Route path="/checkout" element={<CustomerRoute><CheckoutPage /></CustomerRoute>} />
      <Route path="/orders" element={<CustomerRoute><OrdersPage /></CustomerRoute>} />
      <Route path="/orders/:id" element={<CustomerRoute><OrderDetailPage /></CustomerRoute>} />
      <Route path="/cancellations" element={<CustomerRoute><CancellationsPage /></CustomerRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
      <Route path="/admin/foods" element={<AdminRoute><AdminFoodsPage /></AdminRoute>} />
      <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
      <Route path="/admin/cancellations" element={<AdminRoute><AdminCancellationsPage /></AdminRoute>} />
      <Route path="*" element={<CustomerLayout><div className="site-container not-found"><h1>That page wandered off.</h1><p>Let's get you back to something delicious.</p><a className="button button-primary" href="/">Back home</a></div></CustomerLayout>} />
    </Routes>
  );
}
