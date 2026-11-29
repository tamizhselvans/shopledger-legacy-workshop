# Repository Guidelines

## Stack

ShopLedger is a Node.js application using Express 4 and CommonJS modules. Its browser UI uses HTML, CSS, and plain JavaScript. Persistent data is stored in `data/db.json` through synchronous filesystem reads and writes in `lib/store.js`.

## Module Map

- `server.js` serves `public/`, mounts API routers, and serves printable invoices.
- `routes/` contains `products.js`, `orders.js`, `customers.js`, and `reports.js` for HTTP endpoints.
- `lib/` contains order, inventory, pricing, coupon, tax, ledger, invoice, report, date, and JSON-store logic.
- `config.js` defines the port, shop details, tax slabs, coupons, and inventory defaults.
- `public/` contains the POS and reporting UI: `index.html`, `js/app.js`, and `css/style.css`.
- `data/db.json` contains product, customer, order, settlement, and audit records.

## Commands

- `npm start` starts the app with `node server.js` (default port `3000`; set `PORT` to override).
- `npm test` is currently a placeholder and exits with “Error: no test specified.” There is no configured test framework or suite.

## Change Rules

- Before changing behavior, write characterization tests that capture the current behavior, then update the implementation and tests for the intended change.
- Change only the module the ticket is about. Keep edits scoped to that module; do not make unrelated refactors or edits elsewhere.
- Tests must never read from or write to `data/db.json`. Use isolated test data and temporary files when persistence behavior needs coverage.
- Do not add dependencies. Use the packages and built-in Node.js capabilities already available in the repository.
