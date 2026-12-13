# RabShop - Production Capstone Project

A complete client-side web application that combines everything from the RabTech Academy
Full Stack Web Development internship: semantic and accessible HTML, a mobile-first design system,
asynchronous JavaScript with a REST API, and live deployment.

**Live demo:** _paste your Vercel / Netlify URL here_

**Demo login:** `demo@rab.com` / `Demo@123` (or register a new account)

## Feature highlights

- **Authentication simulation:** register, log in, log out, persistent session, SHA-256 hashed passwords (client-side demo only, not real security)
- **Interactive catalog:** product grid loaded from the public FakeStoreAPI, real-time search, category filter, sorting
- **Dynamic CRUD:** add, edit and delete products through an accessible modal form with validation
- **Persistent state:** users, session, catalog, per-user cart and preferences are stored in `localStorage`
- **Resilient:** loading fallback to a bundled sample catalog if the API is unreachable, with a user-friendly banner
- **Responsive and accessible:** mobile-first CSS Grid (768 / 1024 / 1440px), dark mode, labels, ARIA live regions, native `<dialog>`, keyboard focus styles
- **Safe DOM rendering:** no `innerHTML`, all nodes are built with `createElement`

## Architecture

```mermaid
flowchart TD
    UI[index.html + style.css] --> APP[app.js<br/>events and wiring]
    APP --> VIEW[ui.js<br/>DOM rendering]
    APP --> STORE[store.js<br/>auth, CRUD, cart, prefs]
    APP --> API[api.js<br/>fetch + fallback data]
    STORE --> LS[(localStorage)]
    API --> REST[(FakeStoreAPI)]
```

```mermaid
sequenceDiagram
    participant U as User
    participant A as app.js
    participant S as store.js
    participant R as FakeStoreAPI
    U->>A: Log in
    A->>S: login(email, password)
    S-->>A: session saved
    A->>S: hasProducts()?
    alt first visit
        A->>R: GET /products
        R-->>A: products (or error -> fallback)
        A->>S: setProducts()
    end
    A-->>U: render catalog
    U->>A: Add / edit / delete product
    A->>S: addProduct / updateProduct / deleteProduct
    A-->>U: re-render + toast
```

| File | Responsibility |
|------|----------------|
| `index.html` | Semantic page structure, auth forms, catalog, dialog |
| `style.css` | Design tokens, responsive grid, dark mode |
| `app.js` | Application logic and event wiring |
| `ui.js` | DOM rendering helpers |
| `store.js` | Persistent state (auth, products, cart, prefs) |
| `api.js` | REST client and offline fallback data |

## Run locally

ES modules require a web server (opening the file directly will not work):

```bash
git clone <your-repo-url>
cd <repo-folder>
python3 -m http.server 8000
# open http://localhost:8000
```

## Deployment

Static site, no build step. Deployed on Vercel (import the GitHub repo, framework preset "Other",
leave build command and output directory empty).

## Notes

Authentication here is a front-end simulation for learning purposes. A production app would
verify credentials on a server.
