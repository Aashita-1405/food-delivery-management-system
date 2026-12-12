import { Link, NavLink } from "react-router-dom";
import { ArrowRight, LayoutDashboard, Leaf, LogOut, PackageCheck, RotateCcw, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useAuth, useCart } from "./context";
import { formatCurrency } from "./utils/format";
import { foodImage } from "./utils/foodPresentation";

export function Brand({ inverse = false }) {
  return (
    <Link to="/" className={`brand ${inverse ? "brand-inverse" : ""}`} aria-label="CRAVE home">
      <span className="brand-mark"><Leaf size={17} strokeWidth={2.5} /></span>
      <span>crave<span className="brand-period">.</span></span>
    </Link>
  );
}

export function CustomerLayout({ children }) {
  const { user, logout } = useAuth();
  const cart = useCart();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Could not sign out.", error);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="customer-header">
        <div className="site-container header-inner">
          <Brand />
          <nav className="customer-nav" aria-label="Main navigation">
            <NavLink to="/menu" className={({ isActive }) => isActive ? "nav-link nav-link-active" : "nav-link"}>Menu</NavLink>
            {user?.role === "CUSTOMER" && (
              <>
                <NavLink to="/orders" className={({ isActive }) => isActive ? "nav-link nav-link-active" : "nav-link"}>My orders</NavLink>
                <NavLink to="/cancellations" className={({ isActive }) => isActive ? "nav-link nav-link-active" : "nav-link"}>Cancellations</NavLink>
              </>
            )}
          </nav>
          <div className="header-actions">
            {user?.role === "ADMIN" && <Link className="header-admin-link" to="/admin">Admin</Link>}
            {user ? (
              <>
                <span className="header-greeting">Hey, {user.name.split(" ")[0]}</span>
                <button className="icon-button" onClick={handleLogout} aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
              </>
            ) : <Link className="header-signin" to="/login">Sign in</Link>}
            <Link className="cart-button" to="/cart" aria-label={`Cart, ${cart.count} items`}>
              <ShoppingBag size={18} /><span>Cart</span>
              {cart.count > 0 && <span className="cart-count">{cart.count}</span>}
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="site-container footer-inner">
          <Brand />
          <p>Good food, good mood. Made fresh, delivered with care.</p>
          <span>© {new Date().getFullYear()} CRAVE</span>
        </div>
      </footer>
    </div>
  );
}

const adminLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/foods", label: "Menu items", icon: UtensilsCrossed },
  { to: "/admin/orders", label: "Orders", icon: PackageCheck },
  { to: "/admin/cancellations", label: "Cancellations", icon: RotateCcw },
];

export function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Could not sign out.", error);
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand inverse />
        <div className="admin-side-label">WORKSPACE</div>
        <nav className="admin-side-nav" aria-label="Admin navigation">
          {adminLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "admin-nav-item admin-nav-active" : "admin-nav-item"}>
              <span className="admin-nav-icon"><Icon size={16} /></span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user">
            <div className="avatar avatar-dark">{user?.name?.slice(0, 1) || "A"}</div>
            <div><strong>{user?.name || "Admin"}</strong><span>Administrator</span></div>
          </div>
          <button className="admin-logout" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
          <Link className="back-to-store" to="/"><ArrowRight size={14} /> Back to storefront</Link>
        </div>
      </aside>
      <div className="admin-content">
        <header className="admin-topbar">
          <div className="admin-mobile-brand"><Brand /></div>
          <span>Good day, {user?.name?.split(" ")[0] || "Admin"}</span>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}

export function FoodCard({ food }) {
  return (
    <article className={`food-card ${food.available ? "" : "food-card-unavailable"}`}>
      <Link to={`/food/${food.id}`} className="food-photo-link" aria-label={`View ${food.name}`}>
        <img className="food-photo" src={foodImage(food)} alt={food.name} loading="lazy" />
        {!food.available && <span className="unavailable-overlay">Currently unavailable</span>}
      </Link>
      <div className="food-card-content">
        <div className="food-card-title-row">
          <Link to={`/food/${food.id}`} className="food-title">{food.name}</Link>
        </div>
        <p className="food-description">{food.description}</p>
        <div className="food-card-bottom">
          <span className="food-price">{formatCurrency(food.price)}</span>
          <Link to={`/food/${food.id}`} className="food-arrow" aria-label={`View ${food.name}`}><ArrowRight size={17} /></Link>
        </div>
      </div>
    </article>
  );
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  const normalized = (status || "PENDING").toLowerCase().replaceAll("_", " ");
  return <span className={`status-badge status-${normalized.replaceAll(" ", "-")}`}>{normalized}</span>;
}

export function EmptyState({ icon: Icon = ShoppingBag, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={25} /></div>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function FormError({ children }) {
  return children ? <p className="form-error" role="alert">{children}</p> : null;
}

