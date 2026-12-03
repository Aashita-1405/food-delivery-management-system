# CRAVE Food Delivery

CRAVE contains the existing Spring Boot API in `backend/` and a framework-free HTML, CSS, and JavaScript frontend in `frontend/`. The frontend calls the existing `/api/auth`, `/api/foods`, and `/api/orders` endpoints; it does not maintain a separate catalog or order store.

## Requirements

- Java 17
- MySQL 8 with the `food_delivery_db` database
- A current Python 3 installation for serving the static frontend

The backend's datasource settings are in `backend/src/main/resources/application.properties`. Configure these for your local MySQL installation before starting the API. `JWT_SECRET` must be a Base64-encoded key of at least 32 bytes because the backend uses it to sign JWTs.

## Run locally (Windows PowerShell)

In the first terminal, from the project root:

```powershell
$secretBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($secretBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($secretBytes)
Set-Location .\backend
.\mvnw.cmd spring-boot:run
```

In a second terminal, from the project root:

```powershell
Set-Location .\frontend
python -m http.server 5173
```

Open `http://localhost:5173`. The frontend is configured for the API at `http://localhost:8080`; Spring Security CORS permits the static server at `localhost:5173` and `127.0.0.1:5173` (as well as port 5500 for compatibility). Keep the same `JWT_SECRET` for the lifetime of the running backend; changing it invalidates issued access tokens.

To compile the backend from its own directory:

```powershell
Set-Location .\backend
.\mvnw.cmd -DskipTests package
```

## API-backed behavior and access

- Registration creates a `CUSTOMER`; the backend does not expose a public admin-registration operation.
- Menu reads require a signed-in `CUSTOMER` or `ADMIN`. Food creation, updates, and deletion, as well as viewing all orders, require `ADMIN`.
- The order request includes the DTO-required `customerName` and `deliveryAddress` plus food IDs and quantities. The order service associates the saved order with the authenticated JWT user and records that account's name.
- Food responses do not include image or category properties. The UI uses decorative food photography and does not infer catalog categories.
- The backend currently exposes no delivery fee, payment, order-status update, or customer profile endpoints; the UI does not claim to support those features.

Admin access must be provisioned through the existing backend/database setup. A user created using the public registration API receives only the `CUSTOMER` role.
