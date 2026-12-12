import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, CirclePlus, Clock3,
  Ellipsis, Pencil, Search, ShoppingBag, Trash2, UtensilsCrossed, X,
} from "lucide-react";
import { EmptyState, FormError, PageHeading, StatusBadge } from "../components";
import { useAuth } from "../context";
import { api } from "../services/api";
import { cancellationReasons } from "../services/backendApi";
import { formatCurrency } from "../utils/format";
import { foodImage } from "../utils/foodPresentation";

const dateLabel = (value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function AdminDashboardPage() {
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const { session } = useAuth();

  useEffect(() => {
    Promise.all([api.foods.list(session), api.orders.list(session), api.cancellations.list(session)])
      .then(([menu, orderList, cancellationList]) => { setFoods(menu); setOrders(orderList); setRequests(cancellationList); })
      .catch((loadError) => setError(loadError.message));
  }, [session]);

  const revenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const stats = [
    { label: "Total orders", value: orders.length, note: "Across all customers", icon: ShoppingBag, color: "stat-green", trend: "Live" },
    { label: "Menu items", value: foods.length, note: `${foods.filter((food) => food.available).length} currently available`, icon: UtensilsCrossed, color: "stat-yellow", trend: "Live menu" },
    { label: "Order value", value: formatCurrency(revenue), note: "Confirmed order totals", icon: ArrowUpRight, color: "stat-peach", trend: "Live" },
    { label: "Open requests", value: requests.length, note: "Needs your attention", icon: Clock3, color: "stat-purple", trend: requests.length ? "Review now" : "All clear" },
  ];

  return (
    <>
      <PageHeading eyebrow="YOUR STORE AT A GLANCE" title="Overview" description="Here's how things are looking today." action={<Link className="button button-primary" to="/admin/foods"><CirclePlus size={16} /> Add a menu item</Link>} />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="admin-stats-grid">{stats.map(({ label, value, note, icon: Icon, color, trend }) => (
        <article className="admin-stat-card" key={label}>
          <div className="stat-top"><span className={`stat-icon ${color}`}><Icon size={18} /></span><span className="stat-trend">{trend}</span></div>
          <span className="stat-value">{value}</span><strong className="stat-label">{label}</strong><span className="stat-note">{note}</span>
        </article>
      ))}</div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <div className="panel-heading"><div><h2>Recent orders</h2><p>The latest orders from your customers.</p></div><Link className="text-link" to="/admin/orders">All orders <ArrowRight size={15} /></Link></div>
          {orders.length ? <div className="recent-order-list">{orders.slice(0, 4).map((order) => (
            <div className="recent-order-row" key={order.id}><div className="order-initial">{order.customerName?.slice(0, 1) || "C"}</div><div className="recent-order-name"><strong>{order.customerName}</strong><span>Order #{order.id}</span></div><StatusBadge status={order.status} /><strong className="recent-order-total">{formatCurrency(order.totalAmount)}</strong></div>
          ))}</div> : <EmptyState title="No orders yet" description="Customer orders will show here." />}
        </section>
        <section className="admin-panel quick-panel">
          <div className="panel-heading"><div><h2>Quick links</h2><p>Jump into your day.</p></div><Ellipsis size={19} /></div>
          <Link className="quick-link" to="/admin/foods"><span className="quick-icon"><UtensilsCrossed size={17} /></span><span><strong>Manage menu</strong><small>Add or update dishes</small></span><ArrowRight size={16} /></Link>
          <Link className="quick-link" to="/admin/orders"><span className="quick-icon quick-icon-peach"><ShoppingBag size={17} /></span><span><strong>See all orders</strong><small>Check what’s cooking</small></span><ArrowRight size={16} /></Link>
          <Link className="quick-link" to="/admin/cancellations"><span className="quick-icon quick-icon-yellow"><Clock3 size={17} /></span><span><strong>Review requests</strong><small>{requests.length ? `${requests.length} waiting for review` : "Nothing waiting right now"}</small></span><ArrowRight size={16} /></Link>
        </section>
      </div>
    </>
  );
}

const emptyFood = { name: "", description: "", price: "", available: true };

export function AdminFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyFood);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { session } = useAuth();

  async function loadFoods() {
    try {
      setFoods(await api.foods.list(session));
    } catch (loadError) {
      setError(loadError.message);
    }
  }
  useEffect(() => { loadFoods(); }, [session]);

  const visibleFoods = foods.filter((food) => `${food.name} ${food.description}`.toLowerCase().includes(search.toLowerCase()));

  function startCreate() {
    setEditingId(null);
    setForm(emptyFood);
    setError("");
    setShowForm(true);
  }

  function startEdit(food) {
    setEditingId(food.id);
    setForm({ name: food.name, description: food.description, price: food.price, available: food.available });
    setError("");
    setShowForm(true);
  }

  async function saveFood(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const details = { ...form, price: Number(form.price) };
    try {
      if (editingId) {
        await api.foods.update(editingId, details, session);
        setMessage("Menu item updated.");
      } else {
        await api.foods.create(details, session);
        setMessage("Menu item added.");
      }
      setShowForm(false);
      await loadFoods();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function removeFood(food) {
    if (!window.confirm(`Remove "${food.name}" from the menu?`)) return;
    setError("");
    setMessage("");
    try {
      await api.foods.remove(food.id, session);
      setFoods((current) => current.filter((entry) => entry.id !== food.id));
      setMessage(`${food.name} was removed from the menu.`);
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  async function toggleAvailability(food) {
    setError("");
    setMessage("");
    try {
      const updated = await api.foods.setAvailability(food.id, !food.available, session);
      setFoods((current) => current.map((item) => item.id === updated.id ? updated : item));
      setMessage(`${updated.name} is now ${updated.available ? "available" : "unavailable"}.`);
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  return (
    <>
      <PageHeading eyebrow="YOUR KITCHEN, YOUR CALL" title="Menu items" description="Keep the menu fresh and ready for hungry customers." action={<button className="button button-primary" onClick={startCreate}><CirclePlus size={16} /> Add item</button>} />
      {message && <div className="alert alert-success"><Check size={16} /> {message}</div>}
      {error && !showForm && <div className="alert alert-error">{error}</div>}
      {showForm && <form className="admin-form-panel" onSubmit={saveFood}>
        <div className="panel-heading"><div><h2>{editingId ? "Edit menu item" : "Add a new item"}</h2><p>Give this dish a little introduction.</p></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close form"><X size={18} /></button></div>
        <div className="admin-form-grid">
          <label className="form-label">Name<input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label className="form-label">Price (₹)<input type="number" min="1" step="1" required value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label>
          <label className="form-label admin-form-wide">Description<textarea required maxLength={500} rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        </div>
        <label className="availability-toggle"><input type="checkbox" checked={form.available} onChange={(event) => setForm({ ...form, available: event.target.checked })} /><span>Available to order</span></label>
        <FormError>{error}</FormError>
        <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-primary">{editingId ? "Save changes" : "Add to menu"} <ArrowRight size={16} /></button></div>
      </form>}
      <section className="admin-panel admin-table-panel">
        <div className="table-toolbar"><div><h2>All menu items <span className="count-pill">{foods.length}</span></h2><p>Manage your current menu.</p></div><label className="search-field admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search menu" /></label></div>
        {visibleFoods.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>ITEM</th><th>PRICE</th><th>AVAILABILITY</th><th></th></tr></thead><tbody>
          {visibleFoods.map((food) => <tr key={food.id}>
            <td><div className="food-table-cell"><img src={foodImage(food)} alt="" /><span><strong>{food.name}</strong><small>{food.description}</small></span></div></td>
            <td className="table-price">{formatCurrency(food.price)}</td><td><div><StatusBadge status={food.available ? "AVAILABLE" : "UNAVAILABLE"} /><button className="text-link" onClick={() => toggleAvailability(food)}>{food.available ? "Mark unavailable" : "Mark available"}</button></div></td>
            <td><div className="table-actions"><button className="table-icon-button" onClick={() => startEdit(food)} aria-label={`Edit ${food.name}`}><Pencil size={15} /></button><button className="table-icon-button delete-action" onClick={() => removeFood(food)} aria-label={`Remove ${food.name}`}><Trash2 size={15} /></button></div></td>
          </tr>)}
        </tbody></table></div> : <EmptyState title="No menu items found" description={search ? "Try a different search." : "Add your first dish to get started."} />}
      </section>
    </>
  );
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { session } = useAuth();
  useEffect(() => {
    api.orders.list(session).then(setOrders).catch((loadError) => setError(loadError.message));
  }, [session]);
  const filtered = orders.filter((order) => `${order.id} ${order.customerName}`.toLowerCase().includes(search.toLowerCase()));

  async function advanceStatus(order) {
    const nextStatus = {
      PLACED: "CONFIRMED",
      CONFIRMED: "PREPARING",
      PREPARING: "READY",
      READY: "DELIVERED",
    }[order.status];
    if (!nextStatus) return;
    setError("");
    setMessage("");
    try {
      const updated = await api.orders.updateStatus(order.id, nextStatus, session);
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
      setMessage(`Order #${order.id} updated to ${nextStatus}.`);
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  return (
    <>
      <PageHeading eyebrow="WHAT'S COOKING" title="Orders" description="A clear view of what's coming through the kitchen." />
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success"><Check size={16} /> {message}</div>}
      <section className="admin-panel admin-table-panel">
        <div className="table-toolbar"><div><h2>All orders <span className="count-pill">{orders.length}</span></h2><p>Order details and delivery information.</p></div><label className="search-field admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or order" /></label></div>
        {filtered.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEMS</th><th>STATUS</th><th>TOTAL</th><th></th></tr></thead><tbody>
          {filtered.map((order) => <tr key={order.id}><td><strong className="table-order-id">#{order.id}</strong></td><td><span className="table-customer">{order.customerName}</span></td><td><span className="table-items">{order.items?.map((item) => `${item.quantity} × ${item.foodName}`).join(", ")}</span></td><td><StatusBadge status={order.status} /></td><td className="table-price">{formatCurrency(order.totalAmount)}</td><td>{["PLACED", "CONFIRMED", "PREPARING", "READY"].includes(order.status) && <button className="button button-outline" onClick={() => advanceStatus(order)}>Advance status</button>}</td></tr>)}
        </tbody></table></div> : <EmptyState title="No orders match" description={search ? "Try another search." : "Orders will appear when customers check out."} />}
      </section>
    </>
  );
}

export function AdminCancellationsPage() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [feePercentage, setFeePercentage] = useState("0");
  const [adminRemark, setAdminRemark] = useState("");
  const [message, setMessage] = useState("");
  const { session } = useAuth();

  async function loadRequests() {
    try {
      setRequests(await api.cancellations.list(session));
    } catch (loadError) {
      setError(loadError.message);
    }
  }
  useEffect(() => { loadRequests(); }, [session]);

  async function review(request, decision) {
    setError("");
    setMessage("");
    try {
      if (decision === "APPROVED") {
        await api.cancellations.approve(request.id, { feePercentage: Number(feePercentage), adminRemark }, session);
      } else {
        await api.cancellations.reject(request.id, { adminRemark }, session);
      }
      setMessage(`Request for order #${request.orderId} ${decision.toLowerCase()}.`);
      setActiveId(null);
      setFeePercentage("0");
      setAdminRemark("");
      await loadRequests();
    } catch (reviewError) {
      setError(reviewError.message);
    }
  }

  return (
    <>
      <PageHeading eyebrow="CUSTOMER CARE" title="Cancellation requests" description="Review each request with a little care." />
      {message && <div className="alert alert-success"><Check size={16} /> {message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {requests.length ? <div className="admin-cancellation-list">{requests.map((request) => (
        <article className="admin-cancellation-card" key={request.id}>
          <div className="admin-cancel-top"><div><span className="order-number">Order #{request.orderId}</span><span className="order-date">Requested {dateLabel(request.requestedAt)}</span></div><StatusBadge status={request.status} /></div>
          <div className="admin-cancel-info">
            <div><span className="table-label">CUSTOMER</span><strong>{request.customerName}</strong><small>{request.customerEmail}</small></div>
            <div><span className="table-label">ORDER TOTAL</span><strong>{formatCurrency(request.orderAmount)}</strong></div>
            <div><span className="table-label">REASON</span><strong>{cancellationReasons.find(([reason]) => reason === request.reason)?.[1] || request.reason}</strong></div>
          </div>
          {request.explanation && <p className="cancellation-explanation">“{request.explanation}”</p>}
          {request.status === "PENDING" && <div className="admin-cancel-actions">
            <button className="button button-outline button-danger" onClick={() => review(request, "REJECTED")}><X size={16} /> Reject</button>
            <button className="button button-primary" onClick={() => { setActiveId(activeId === request.id ? null : request.id); setAdminRemark(""); }}><Check size={16} /> Review & approve</button>
          </div>}
          {activeId === request.id && <div className="approval-form">
            <label className="form-label">Cancellation fee<select value={feePercentage} onChange={(event) => setFeePercentage(event.target.value)}><option value="0">No fee (0%)</option><option value="5">5% fee</option></select></label>
            <label className="form-label">Note to customer <span className="optional-label">Optional</span><input value={adminRemark} maxLength={1000} onChange={(event) => setAdminRemark(event.target.value)} placeholder="Add a short note" /></label>
            <button className="button button-primary" onClick={() => review(request, "APPROVED")}>Approve request <ArrowRight size={15} /></button>
          </div>}
        </article>
      ))}</div> : <EmptyState title="All caught up" description="There are no cancellation requests to review." action={<Link className="button button-outline" to="/admin">Back to overview</Link>} />}
    </>
  );
}
