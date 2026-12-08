import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Check, Clock3, MapPin, Minus, Plus,
  Leaf, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Trash2, Truck,
} from "lucide-react";
import { cancellationReasons } from "../data/mockData";
import {
  EmptyState, FoodCard, FormError, PageHeading, StatusBadge, fallbackImage,
} from "../components";
import { useAuth, useCart } from "../context";
import { api } from "../services/api";
import { formatCurrency } from "../utils/format";

const dateLabel = (value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function HomePage() {
  const [foods, setFoods] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const cart = useCart();
  const { user, session } = useAuth();

  useEffect(() => {
    api.foods.list(session).then(setFoods).catch((loadError) => setError(loadError.message));
  }, [session]);

  const categories = ["All", ...["Breakfast", "Lunch", "Dinner"].filter((item) => foods.some((food) => food.category === item))];
  const visibleFoods = foods.filter((food) => {
    const matchesCategory = category === "All" || food.category === category;
    const text = `${food.name} ${food.description}`.toLowerCase();
    return matchesCategory && text.includes(search.toLowerCase());
  });

  return (
    <>
      <section className="hero-section">
        <div className="site-container hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker"><Sparkles size={14} /> TAMIL NADU & INDIAN FAVORITES</span>
            <h1>What's cooking<br /><span>today?</span></h1>
            <p>From South Indian staples to Indian classics, freshly made and delivered to your door.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">Explore the menu <ArrowRight size={17} /></a>
              <div className="hero-delivery"><span className="delivery-icon"><Truck size={16} /></span><span>At your door in <strong>25–35 min</strong></span></div>
            </div>
            <div className="hero-proof"><div className="proof-avatars"><span>A</span><span>M</span><span>J</span><span>+</span></div><div><strong>4.9/5</strong><span> loved by our neighbors</span></div></div>
          </div>
          <div className="hero-image-wrap">
            <img className="hero-image" src="https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=85" alt="A plate of fragrant Indian biryani" />
            <div className="hero-image-note"><span className="note-star"><Star size={16} fill="currentColor" /></span><span><strong>Made fresh</strong><small>Never from a freezer</small></span></div>
            <div className="hero-image-chip"><span className="chip-dot" /> Fresh today</div>
          </div>
        </div>
        <div className="hero-bottom-shape" />
      </section>

      <section className="benefit-strip">
        <div className="site-container benefit-grid">
          <div><span className="benefit-icon benefit-green"><Leaf size={18} /></span><span><strong>Good ingredients</strong><small>Thoughtfully sourced</small></span></div>
          <div><span className="benefit-icon benefit-peach"><Clock3 size={18} /></span><span><strong>Right on time</strong><small>Quick, careful delivery</small></span></div>
          <div><span className="benefit-icon benefit-yellow"><ShieldCheck size={18} /></span><span><strong>Made with care</strong><small>Every order, every time</small></span></div>
        </div>
      </section>

      <section id="menu" className="site-container menu-section">
        <div className="menu-heading-row">
          <PageHeading eyebrow="THE GOOD STUFF" title="What's on the menu?" description="A little something for every kind of hungry." />
          {user?.role === "ADMIN" && <Link className="text-link" to="/admin">Open admin <ArrowRight size={16} /></Link>}
        </div>
        <div className="menu-toolbar">
          <div className="category-pills">
            {categories.map((item) => <button key={item} className={`category-pill ${item === category ? "category-pill-active" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find your favorite..." aria-label="Search menu" /></label>
        </div>
        {error ? <div className="alert alert-error">{error}</div> : null}
        {visibleFoods.length > 0 ? (
          <div className="food-grid">{visibleFoods.map((food) => <FoodCard key={food.id} food={food} />)}</div>
        ) : !error && <EmptyState title="Nothing on the menu yet" description="Try another search or check back soon." />}
        <div className="menu-bottom"><span>Good food is worth slowing down for.</span><span>{cart.count > 0 ? `${cart.count} item${cart.count === 1 ? "" : "s"} in your bag` : "Made to order, just for you"}</span></div>
      </section>
    </>
  );
}

export function FoodDetailPage() {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart();
  const navigate = useNavigate();
  const { session } = useAuth();

  useEffect(() => {
    api.foods.get(id, session).then(setFood).catch((loadError) => setError(loadError.message));
  }, [id, session]);

  if (error) return <div className="site-container page-content"><div className="alert alert-error">{error}</div><Link className="text-link" to="/">Back to menu</Link></div>;
  if (!food) return <div className="site-container page-content loading-state">Loading your pick...</div>;

  function addToCart() {
    cart.addItem(food, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="site-container page-content">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to menu</Link>
      <div className="food-detail-grid">
        <div className="food-detail-image"><img src={food.image || fallbackImage(food.id)} alt={food.name} /></div>
        <div className="food-detail-copy">
          {food.tag && <span className="food-tag detail-tag">{food.tag}</span>}
          <p className="eyebrow">{food.category || "MADE FRESH DAILY"}</p>
          <h1>{food.name}</h1>
          <div className="detail-rating"><Star size={15} fill="currentColor" /> {food.rating || "4.8"} <span>·</span><Clock3 size={15} /> {food.time || "15–20 min"}</div>
          <p className="detail-description">{food.description}</p>
          <div className="detail-price">{formatCurrency(food.price)}</div>
          <div className="detail-add-row">
            <div className="quantity-control">
              <button aria-label="Remove one" onClick={() => setQuantity((amount) => Math.max(1, amount - 1))}><Minus size={15} /></button>
              <span>{quantity}</span>
              <button aria-label="Add one" onClick={() => setQuantity((amount) => amount + 1)}><Plus size={15} /></button>
            </div>
            <button className="button button-primary button-grow" onClick={addToCart} disabled={!food.available}>
              {added ? <><Check size={17} /> Added to bag</> : <><ShoppingBag size={17} /> Add to bag · {formatCurrency(food.price * quantity)}</>}
            </button>
          </div>
          {!food.available && <p className="form-error">This item is currently unavailable.</p>}
          <div className="detail-note"><ShieldCheck size={17} /> Prepared fresh when you order. No surprises, just good food.</div>
          {added && <button className="text-link detail-cart-link" onClick={() => navigate("/cart")}>View your bag <ArrowRight size={15} /></button>}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(user.role === "ADMIN" ? "/admin" : "/menu", { replace: true });
  }, [user, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const signedIn = await login(form);
      navigate(location.state?.from || (signedIn.role === "ADMIN" ? "/admin" : "/menu"), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  async function useDemo(email) {
    setForm({ email, password: "password" });
    setError("");
    setBusy(true);
    try {
      const signedIn = await login({ email, password: "password" });
      navigate(signedIn.role === "ADMIN" ? "/admin" : "/menu", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon"><ShoppingBag size={22} /></div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Good to see you.</h1>
        <p className="auth-subtitle">Sign in to pick up where your appetite left off.</p>
        <form className="form-stack" onSubmit={submit}>
          <label className="form-label">Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label className="form-label">Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your password" /></label>
          <FormError>{error}</FormError>
          <button className="button button-primary button-full" disabled={busy}>{busy ? "Signing you in..." : "Sign in"} <ArrowRight size={16} /></button>
        </form>
        <div className="demo-divider"><span>TRY A DEMO ACCOUNT</span></div>
        <div className="demo-buttons">
          <button disabled={busy} onClick={() => useDemo("alex@example.com")}><span className="demo-avatar">A</span><span><strong>Customer</strong><small>alex@example.com</small></span><ArrowRight size={15} /></button>
          <button disabled={busy} onClick={() => useDemo("admin@example.com")}><span className="demo-avatar demo-avatar-admin">T</span><span><strong>Admin</strong><small>admin@example.com</small></span><ArrowRight size={15} /></button>
        </div>
        <p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(user.role === "ADMIN" ? "/admin" : "/menu", { replace: true });
  }, [user, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await register(form);
      if (result.accessToken) navigate("/menu", { replace: true });
      else navigate("/login", { replace: true, state: { email: form.email } });
    } catch (registerError) {
      setError(registerError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon"><Sparkles size={22} /></div>
        <p className="eyebrow">COME ON IN</p>
        <h1>Let's make it delicious.</h1>
        <p className="auth-subtitle">Create your account and your next favorite is just around the corner.</p>
        <form className="form-stack" onSubmit={submit}>
          <label className="form-label">Your name<input autoComplete="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" /></label>
          <label className="form-label">Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label className="form-label">Password<input type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" /></label>
          <FormError>{error}</FormError>
          <button className="button button-primary button-full" disabled={busy}>{busy ? "Creating your account..." : "Create account"} <ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}

export function CartPage() {
  const cart = useCart();
  return (
    <div className="site-container page-content">
      <PageHeading eyebrow="YOUR PICKS" title="Your bag" description="Everything's made fresh once you check out." />
      {cart.items.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Your bag is taking a breather" description="Find something delicious on the menu and we'll save it here." action={<Link className="button button-primary" to="/menu">Browse the menu <ArrowRight size={16} /></Link>} />
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.id}>
                <img src={item.image || fallbackImage(item.id)} alt="" />
                <div className="cart-item-info"><Link to={`/food/${item.id}`}>{item.name}</Link><span>{formatCurrency(item.price)} each</span></div>
                <div className="quantity-control">
                  <button aria-label={`Remove one ${item.name}`} onClick={() => cart.changeQuantity(item.id, item.quantity - 1)}><Minus size={14} /></button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Add one ${item.name}`} onClick={() => cart.changeQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                </div>
                <strong className="cart-line-total">{formatCurrency(item.price * item.quantity)}</strong>
                <button className="remove-item" aria-label={`Remove ${item.name}`} onClick={() => cart.changeQuantity(item.id, 0)}><Trash2 size={16} /></button>
              </article>
            ))}
            <Link to="/menu" className="text-link cart-continue"><ArrowLeft size={15} /> Keep browsing</Link>
          </div>
          <aside className="order-summary">
            <h2>Order summary</h2>
            <div className="summary-line"><span>Subtotal</span><strong>{formatCurrency(cart.subtotal)}</strong></div>
            <div className="summary-line"><span>Delivery</span><span>Calculated at checkout</span></div>
            <div className="summary-total"><span>Total</span><strong>{formatCurrency(cart.subtotal)}</strong></div>
            <p className="summary-note"><ShieldCheck size={15} /> No payment is collected in this demo.</p>
            <Link className="button button-primary button-full" to="/checkout">Continue to checkout <ArrowRight size={16} /></Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const cart = useCart();
  const { user, session } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customerName: user.name, deliveryAddress: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!cart.items.length) return <div className="site-container page-content"><EmptyState title="Your bag is empty" description="Add something tasty before checking out." action={<Link className="button button-primary" to="/menu">Browse the menu</Link>} /></div>;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const order = await api.orders.create({
        customerName: form.customerName,
        deliveryAddress: form.deliveryAddress,
        items: cart.items.map(({ id, quantity }) => ({ foodId: id, quantity })),
      }, session);
      cart.clearCart();
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
    } catch (orderError) {
      setError(orderError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="site-container page-content">
      <Link to="/cart" className="back-link"><ArrowLeft size={16} /> Back to your bag</Link>
      <PageHeading eyebrow="ALMOST THERE" title="Delivery details" description="Just the essentials, and we’ll get it on its way." />
      <div className="cart-layout checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>Where should we bring it?</h2>
          <label className="form-label">Name for the order<input required value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} /></label>
          <label className="form-label">Delivery address<textarea required rows="3" value={form.deliveryAddress} onChange={(event) => setForm({ ...form, deliveryAddress: event.target.value })} placeholder="Street address, apartment, city" /></label>
          <FormError>{error}</FormError>
          <div className="checkout-disclaimer"><MapPin size={17} /> For this demo, your order is saved locally in this browser.</div>
          <button className="button button-primary button-full" disabled={busy}>{busy ? "Placing your order..." : "Place order"} <ArrowRight size={16} /></button>
        </form>
        <aside className="order-summary">
          <h2>Your order</h2>
          {cart.items.map((item) => <div className="summary-line" key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></div>)}
          <div className="summary-total"><span>Total</span><strong>{formatCurrency(cart.subtotal)}</strong></div>
          <p className="summary-note"><ShieldCheck size={15} /> Secure checkout preview</p>
        </aside>
      </div>
    </div>
  );
}

export function OrdersPage() {
  const { user, session } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.orders.mine(session).then(setOrders).catch((loadError) => setError(loadError.message));
  }, [session]);
  return (
    <div className="site-container page-content">
      <PageHeading eyebrow="YOUR CRAVE HISTORY" title="My orders" description="All the good meals you've had delivered." />
      {error && <div className="alert alert-error">{error}</div>}
      {orders.length ? <div className="orders-list">
        {orders.map((order) => <Link className="order-card" to={`/orders/${order.id}`} key={order.id}>
          <div className="order-card-top"><div><span className="order-number">Order #{order.id}</span><span className="order-date">{dateLabel(order.placedAt)}</span></div><StatusBadge status={order.status} /></div>
          <div className="order-card-bottom"><span>{order.items?.map((item) => `${item.quantity} × ${item.foodName}`).join(" · ")}</span><strong>{formatCurrency(order.totalAmount)} <ArrowRight size={15} /></strong></div>
        </Link>)}
      </div> : !error && <EmptyState title="No orders just yet" description="Your first favorite is waiting on the menu." action={<Link className="button button-primary" to="/menu">Browse the menu <ArrowRight size={16} /></Link>} />}
    </div>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const { session } = useAuth();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [cancellations, setCancellations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ reason: "", explanation: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.justPlaced ? "Your order is in! Thanks for choosing CRAVE." : "");

  useEffect(() => {
    Promise.all([api.orders.getMine(id, session), api.cancellations.mine(session)])
      .then(([foundOrder, requests]) => { setOrder(foundOrder); setCancellations(requests); })
      .catch((loadError) => setError(loadError.message));
  }, [id, session]);

  const existingRequest = cancellations.find((item) => item.orderId === Number(id));

  async function requestCancellation(event) {
    event.preventDefault();
    setError("");
    try {
      const request = await api.cancellations.create(id, form, session);
      setCancellations((current) => [request, ...current]);
      setShowForm(false);
      setMessage("Cancellation request sent. You can follow its progress in Cancellations.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (error && !order) return <div className="site-container page-content"><div className="alert alert-error">{error}</div><Link className="text-link" to="/orders">Back to orders</Link></div>;
  if (!order) return <div className="site-container page-content loading-state">Loading order details...</div>;

  return (
    <div className="site-container page-content">
      <Link to="/orders" className="back-link"><ArrowLeft size={16} /> All orders</Link>
      <PageHeading eyebrow={`ORDER #${order.id}`} title="Order details" description={`Placed ${dateLabel(order.placedAt)}`} action={<StatusBadge status={order.status} />} />
      {message && <div className="alert alert-success"><Check size={17} /> {message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="order-detail-layout">
        <section className="detail-panel">
          <h2>In your order</h2>
          {order.items?.map((item) => <div className="detail-order-item" key={item.foodId}><div><strong>{item.quantity} × {item.foodName}</strong><span>{formatCurrency(item.unitPrice)} each</span></div><strong>{formatCurrency(item.subtotal)}</strong></div>)}
          <div className="summary-total"><span>Total paid</span><strong>{formatCurrency(order.totalAmount)}</strong></div>
        </section>
        <aside className="detail-panel delivery-panel">
          <h2>Delivery details</h2>
          <div className="delivery-detail"><MapPin size={17} /><span><strong>{order.customerName}</strong><small>{order.deliveryAddress}</small></span></div>
          <div className="delivery-detail"><Clock3 size={17} /><span><strong>Made fresh for you</strong><small>Delivery timing shown in the menu</small></span></div>
        </aside>
      </div>
      <section className="cancel-request-panel">
        <div><h2>Need to cancel?</h2><p>Send a request and our team will take a look.</p></div>
        {existingRequest ? <div className="cancel-existing"><StatusBadge status={existingRequest.status} /><Link to="/cancellations" className="text-link">View request <ArrowRight size={15} /></Link></div>
          : <button className="button button-outline" onClick={() => setShowForm((open) => !open)}>{showForm ? "Close" : "Request cancellation"}</button>}
        {showForm && <form className="cancel-form" onSubmit={requestCancellation}>
          <label className="form-label">Why would you like to cancel?
            <select required value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })}>
              <option value="">Choose a reason</option>{cancellationReasons.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="form-label">Anything else? <span className="optional-label">Optional</span><textarea rows="3" maxLength="1000" value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} placeholder="Add a little more detail..." /></label>
          <button className="button button-primary">Send request <ArrowRight size={16} /></button>
        </form>}
      </section>
    </div>
  );
}

export function CancellationsPage() {
  const { session } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.cancellations.mine(session).then(setRequests).catch((loadError) => setError(loadError.message));
  }, [session]);
  return (
    <div className="site-container page-content">
      <PageHeading eyebrow="REQUESTS & UPDATES" title="Cancellations" description="Keep an eye on requests you've sent to our team." />
      {error && <div className="alert alert-error">{error}</div>}
      {requests.length ? <div className="cancellation-cards">{requests.map((request) => (
        <article className="cancellation-card" key={request.id}>
          <div className="cancellation-card-header"><div><span className="order-number">Order #{request.orderId}</span><span className="order-date">Requested {dateLabel(request.requestedAt)}</span></div><StatusBadge status={request.status} /></div>
          <div className="cancellation-card-body"><div><span className="table-label">REASON</span><strong>{cancellationReasons.find(([reason]) => reason === request.reason)?.[1] || request.reason}</strong></div><div><span className="table-label">ORDER TOTAL</span><strong>{formatCurrency(request.orderAmount)}</strong></div></div>
          {request.explanation && <p className="cancellation-explanation">“{request.explanation}”</p>}
          {request.adminRemark && <div className="admin-remark"><strong>Team note</strong><p>{request.adminRemark}</p></div>}
        </article>
      ))}</div> : !error && <EmptyState title="No cancellation requests" description="Any requests you make will show up here." action={<Link className="button button-outline" to="/orders">View my orders</Link>} />}
    </div>
  );
}
