import { Link, NavLink } from "react-router-dom";
import { ArrowRight, Clock3, Leaf, LogOut, ShoppingBag, Star } from "lucide-react";
import { useAuth, useCart } from "./context";
import { PONGAL_IMAGE } from "./data/mockData";
import { formatCurrency } from "./utils/format";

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
  { to: "/admin", label: "Overview", icon: "⌂", end: true },
  { to: "/admin/foods", label: "Menu items", icon: "◈" },
  { to: "/admin/orders", label: "Orders", icon: "▣" },
  { to: "/admin/cancellations", label: "Cancellations", icon: "↩" },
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
          {adminLinks.map(({ to, label, icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "admin-nav-item admin-nav-active" : "admin-nav-item"}>
              <span className="admin-nav-icon">{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user">
            <div className="avatar avatar-dark">{user?.name?.slice(0, 1) || "A"}</div>
            <div><strong>{user?.name || "Admin"}</strong><span>Administrator</span></div>
          </div>
          <button className="admin-logout" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
          <Link className="back-to-store" to="/">← Back to storefront</Link>
        </div>
      </aside>
      <div className="admin-content">
        <header className="admin-topbar">
          <div className="admin-mobile-brand"><Brand /></div>
          <span>Good day, {user?.name?.split(" ")[0] || "Admin"} <span aria-hidden="true">✦</span></span>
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
        <img className="food-photo" src={food.image || fallbackImage(food.id)} alt={food.name} loading="lazy" />
        {food.tag && <span className="food-tag">{food.tag}</span>}
        {!food.available && <span className="unavailable-overlay">Currently unavailable</span>}
      </Link>
      <div className="food-card-content">
        <div className="food-card-title-row">
          <Link to={`/food/${food.id}`} className="food-title">{food.name}</Link>
          <span className="food-rating"><Star size={13} fill="currentColor" /> {food.rating || "4.8"}</span>
        </div>
        <p className="food-description">{food.description}</p>
        <div className="food-card-bottom">
          <span className="food-price">{formatCurrency(food.price)}</span>
          <span className="food-time"><Clock3 size={14} /> {food.time || "15–20 min"}</span>
          <Link to={`/food/${food.id}`} className="food-arrow" aria-label={`View ${food.name}`}><ArrowRight size={17} /></Link>
        </div>
      </div>
    </article>
  );
}

export function fallbackImage(id) {
  const images = [
    PONGAL_IMAGE,
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
    "/images/idli.jpg",
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85",
  ];
  return images[Math.abs(Number(id) || 0) % images.length];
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

