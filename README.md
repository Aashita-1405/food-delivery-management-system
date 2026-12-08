# CRAVE Food Delivery

CRAVE includes the Spring Boot API in `backend/` and a separate React + Vite frontend in `frontend-vite/`. The frontend currently runs entirely on local mock data; it does not make API requests or modify the backend. Its sample Indian menu and rupee prices are based on the supplied frontend archive.

## Run the frontend

From the project root, in PowerShell:

```powershell
Set-Location .\frontend-vite
npm install
npm run dev
```

Open the local URL printed by Vite. Demo data is saved in browser storage, so menu edits, orders, and cancellation requests persist in that browser.

### Demo accounts

Use the **Sign in** page and choose either built-in demo account:

- Customer: `alex@example.com`
- Admin: `admin@example.com`
- Password for either account: `password`

Registration creates a customer account. The role-specific admin pages are only available to the demo admin account.

## Backend integration (not enabled)

The UI service interface lives in `frontend-vite/src/services/`. The active `api.js` exports the mock adapter. `backendApi.js` and `apiClient.js` are prepared for the existing REST routes, Bearer access token, and refresh-token cookie, but are not imported by the app and make no requests. To connect the backend later, configure `VITE_API_BASE_URL` (defaults to `http://localhost:8080/api`) and explicitly switch the exported adapter in `api.js`.

The backend food DTO has no image or category fields; those are presentation-only mock properties and are omitted by the prepared backend adapter. Registration is customer-only, and admin accounts must be provisioned through the existing backend/database setup.

### Image attribution

The Pongal photo is by Dhivya Bharathi Official, [“Pongal with chatni”](https://commons.wikimedia.org/wiki/File:Pongal_with_chatni.jpg), Wikimedia Commons, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Run the backend

Backend setup is separate from the mock frontend. Configure the datasource in `backend/src/main/resources/application.properties` and set `JWT_SECRET` to a Base64-encoded key of at least 32 bytes before starting Spring Boot:

```powershell
$secretBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($secretBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($secretBytes)
Set-Location .\backend
.\mvnw.cmd spring-boot:run
```

To compile the backend:

```powershell
Set-Location .\backend
.\mvnw.cmd -DskipTests package
```
