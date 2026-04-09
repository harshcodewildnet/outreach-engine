# Modular Outreach Engine — Architecture Plan

## Overview

A plug-and-play email outreach system that can connect to **any database**, read records with varying schemas, map them to a standard email payload (sender, receiver, subject, body), and dispatch emails via SMTP — all through a clean Node.js API and a React frontend.

---

## The Core Problem (and Why It's Interesting)

Different teams will have different DB schemas. One team might store email body in a column called `message`, another in `email_body`, and a third might assemble it from multiple columns at runtime. We need a system flexible enough to accommodate all of these without rewriting core logic.

The solution: a **Connector + Parser** pattern (similar to how ETL pipelines work).

---

## Proposed Architecture

```
React Frontend
     │
     ▼
Node.js API Server
     │
     ├── Connector Layer (DB adapters: MySQL, Postgres, MongoDB, etc.)
     │        │
     │        ▼
     │   Raw DB Records
     │        │
     ├── Parser Layer (team-specific field mappers)
     │        │
     │        ▼
     │   Normalized Email Payload
     │        { from, to, subject, body }
     │        │
     └── SMTP Mailer (Nodemailer)
              │
              ▼
           Sent ✅
```

---

## Layer-by-Layer Breakdown

---

### 1. Connector Layer (DB Adapters)

Each database type gets its own **connector** — a module that knows how to connect to that DB and fetch records from a given table.

**What a connector does:**
- Accepts a connection config (host, port, db name, credentials, table name, filters)
- Returns raw rows from the DB

**Connectors to support initially:**
| Connector | Driver |
|-----------|--------|
| MySQL / MariaDB | `mysql2` |
| PostgreSQL | `pg` |
| MongoDB | `mongoose` / `mongodb` |
| SQLite | `better-sqlite3` |

**Connector Config shape** (stored per-team in a `connectors.json` or in DB):
```json
{
  "id": "team-alpha-crm",
  "type": "mysql",
  "host": "...",
  "port": 3306,
  "database": "crm_db",
  "table": "outreach_queue",
  "credentials": { "user": "...", "password": "..." },
  "filters": { "status": "pending" }
}
```

> **Constraint option**: You can optionally specify required columns. If those columns don't exist on the fetched rows, the connector throws a validation error before data reaches the parser.

---

### 2. Parser Layer (Field Mappers)

This is **the key flexibility layer**. Each team registers a parser — a lightweight JS module that takes raw DB rows and maps them to the normalized email payload.

**Normalized Email Payload (what the system always expects):**
```typescript
{
  from: string,       // sender email
  to: string,         // receiver email
  subject: string,    // email subject
  body: string,       // email body (HTML or plain text)
  metadata?: object   // optional: any extra data to log
}
```

**Two parser modes:**

#### Mode A — Field Map (no-code, config-only)
Teams specify which DB column maps to which email field. Good for simple cases.

```json
{
  "parserId": "team-alpha-parser",
  "mode": "fieldmap",
  "map": {
    "from": "sender_email",
    "to": "recipient",
    "subject": "email_subject",
    "body": "message_body"
  }
}
```

#### Mode B — Custom Function Parser (code, for complex cases)
Teams provide a small JS transformer function for complex mappings (e.g., assembling body from multiple columns, enriching data, etc.).

```js
// parsers/team-beta-parser.js
module.exports = function parse(row) {
  return {
    from: "noreply@company.com",
    to: row.contact_email,
    subject: `Hello ${row.first_name}, your update is ready`,
    body: `<p>Dear ${row.first_name},</p><p>${row.update_notes}</p>`
  };
};
```

This approach is inspired by how Webpack loaders and ESLint plugins work — each parser is a small, independent, swappable module.

---

### 3. SMTP Mailer

Uses **Nodemailer** under the hood. SMTP credentials are stored in `.env` (not in the DB or frontend), loaded at startup.

- Supports single sends and batch sends
- Returns per-email status: `sent`, `failed`, `skipped`
- Logs each attempt (timestamp, to, status, error if any)

---

### 4. API Endpoints (Node.js / Express)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/connectors` | List all registered DB connectors |
| `GET` | `/api/preview/:connectorId` | Fetch & parse records (dry run, no email sent) |
| `POST` | `/api/send/:connectorId` | Fetch, parse, and send emails |
| `GET` | `/api/logs` | View send history/logs |
| `POST` | `/api/connectors` | Register a new DB connector (admin) |

---

### 5. React Frontend

Three main views:

1. **Connector Selector** — Dropdown to choose which DB/team connector to use
2. **Preview Panel** — Shows parsed email payloads fetched from the DB (before sending). Like a "dry run" — review before you fire
3. **Send Panel** — Confirmation UI with a "Send Emails" button that calls the send API, along with a live status readout

> The frontend never holds SMTP credentials or raw DB credentials. Those stay server-side only.

---

## File/Folder Structure

```
modular-outreach-engine/
├── backend/
│   ├── connectors/           # DB adapter modules (mysql.js, postgres.js, etc.)
│   ├── parsers/              # Team-specific field mappers
│   ├── services/
│   │   ├── mailer.js         # Nodemailer wrapper
│   │   └── logger.js         # Send log persistence
│   ├── routes/
│   │   ├── connectors.js
│   │   ├── preview.js
│   │   └── send.js
│   ├── config/
│   │   └── connectors.json   # Registered connector configs
│   ├── .env                  # SMTP creds (never committed)
│   └── index.js              # Express entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ConnectorSelector.jsx
    │   │   ├── PreviewPanel.jsx
    │   │   └── SendPanel.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── ...
```

---

## Open Questions

> [!IMPORTANT]
> **SMTP credentials**: Please share your SMTP details (host, port, user, password, and whether it uses TLS/SSL). These will go into the backend `.env` file.

> [!IMPORTANT]
> **DB access for the first connector**: Which database do you want to wire up first? Please share: DB type (MySQL/Postgres/etc.), host, credentials, table name, and the column names for sender, receiver, subject, and body.

> [!WARNING]
> **Parser registration**: Should parsers be registered dynamically (uploaded via API at runtime) or statically (added as files to the repo and redeployed)? Static is simpler and more secure; dynamic is more flexible but riskier.

> [!NOTE]
> **Authentication**: Should the "Send Emails" button be behind any auth (e.g., login, API key)? Or is this an internal tool where auth isn't needed initially?

> [!NOTE]
> **Batch behavior**: If there are 500 records in the DB, should all 500 be sent at once? Or should we add pagination, rate limiting, or a "send N at a time" control?

---

## Verification Plan

1. Start with a mock connector pointing at a local SQLite test DB
2. Register a simple field-map parser
3. Preview endpoint returns correctly normalized payloads
4. Send endpoint dispatches one real email via SMTP and logs the result
5. React frontend renders preview and triggers send with correct status feedback
