We are building a modular outreach email system that multiple departments/teams can use.

The system must connect to different PostgreSQL databases (schemas may vary between teams), fetch records, map them to a standard email payload, preview emails, and send them using AWS SES.

IMPORTANT:
Do NOT generate code yet.
Provide architecture, module design, data models, flow diagrams, and step-by-step execution plan.

We will use:
Backend: Node.js (Express)
Frontend: React
Database: PostgreSQL
Queue: BullMQ with Redis
Mailer: AWS SES SDK (not SMTP)
Template Engine: Handlebars


========================================
CORE GOAL
========================================

Build a reusable system that can:

1. Connect to PostgreSQL databases
2. Fetch outreach records
3. Parse records with flexible schema mapping
4. Generate email content using templates
5. Preview emails before sending
6. Queue emails safely
7. Send emails using AWS SES
8. Log results
9. Support multiple teams using different DB schemas


========================================
SYSTEM REQUIREMENTS
========================================

We want a modular architecture with these layers:

1. Connector Layer
2. Parser Layer
3. Template Engine
4. Queue System
5. Email Worker
6. SES Mail Sender
7. Logging Layer
8. React UI


========================================
DATABASE CONNECTOR REQUIREMENTS
========================================

We will initially support PostgreSQL only.

Each team may have:

- Different table names
- Different column names
- Different schema structures

So we must support configurable connectors.

Connector config example:

{
  "id": "sales-team-db",
  "type": "postgres",
  "host": "...",
  "port": 5432,
  "database": "...",
  "user": "...",
  "password": "...",
  "table": "outreach_queue",
  "filters": {
    "status": "pending"
  }
}

The connector must:

- Connect to PostgreSQL
- Fetch records
- Apply filters
- Return raw rows


========================================
PARSER LAYER REQUIREMENTS
========================================

We must support flexible schema mapping.

All data must be normalized into:

{
  from: string,
  to: string,
  subject: string,
  body: string,
  templateData?: object
}

Support TWO parser modes:

1. Field Mapping Mode (config only)
2. Custom Parser Mode (code module)

Field mapping example:

{
  "map": {
    "from": "sender_email",
    "to": "recipient_email",
    "subject": "email_subject",
    "body": "email_body"
  }
}

Custom parser example:

Used when body is built from multiple fields.


========================================
TEMPLATE ENGINE REQUIREMENTS
========================================

We will use Handlebars templates.

Templates must support variables like:

Hi {{first_name}},
We noticed your company {{company_name}}.

Template files stored under:

/templates/

The system must:

- Load templates
- Inject dynamic data
- Generate final HTML email


========================================
QUEUE REQUIREMENTS (MANDATORY)
========================================

Emails MUST NOT be sent directly.

All emails must be pushed into a queue.

Use:

BullMQ + Redis

Queue flow:

User clicks "Send"
→ Fetch records
→ Parse records
→ Generate email payloads
→ Push to queue
→ Worker processes queue
→ Worker sends emails via AWS SES

Queue configuration:

- concurrency: 5
- retry attempts: 3
- retry delay: exponential
- batch size: 100 emails


========================================
EMAIL WORKER REQUIREMENTS
========================================

Worker must:

- Pull emails from queue
- Send emails using AWS SES SDK
- Update send status
- Retry failures
- Log results


========================================
AWS SES REQUIREMENTS
========================================

Use AWS SES SDK.

Support:

- Verified sender
- Domain verification
- Bounce handling
- Complaint handling

System must log:

- sent
- failed
- bounced


========================================
LOGGING REQUIREMENTS
========================================

Create logging system storing:

recipient
subject
status
error
sent_at
connector_id

Logs stored in PostgreSQL.


========================================
API ENDPOINT REQUIREMENTS
========================================

Design REST APIs for:

GET  /api/connectors
→ list connectors

POST /api/connectors
→ create connector

GET  /api/preview/:connectorId
→ fetch and parse records
→ return normalized payload
→ do NOT send emails

POST /api/send/:connectorId
→ queue emails
→ return job status

GET /api/logs
→ fetch send logs


========================================
REACT FRONTEND REQUIREMENTS
========================================

Create React UI with:

1. Connector Selector
Dropdown to choose database

2. Preview Panel
Show parsed email preview

Display:

To
Subject
Body preview

3. Send Panel
"Send Emails" button

Show:

Progress
Success count
Failure count

Frontend must NOT contain:

SMTP creds
DB credentials


========================================
FOLDER STRUCTURE REQUIREMENTS
========================================

Design full folder structure for:

backend/

connectors/
parsers/
templates/
queue/
workers/
services/
routes/
models/
config/

frontend/

components/
pages/
services/


========================================
ERROR HANDLING REQUIREMENTS
========================================

System must handle:

- DB connection failures
- Parser errors
- Template errors
- SES failures
- Queue failures

Failures must:

- Log errors
- Retry if applicable


========================================
SECURITY REQUIREMENTS
========================================

Credentials must:

- Be stored in .env
- Never exposed to frontend

Support:

- Basic authentication
OR
- API key protection


========================================
FUTURE EXPANSION REQUIREMENTS
========================================

Design architecture so that later we can add:

1. LinkedIn message sending
2. Campaign scheduling
3. Follow-up sequences
4. Multi-channel messaging
   (Email + LinkedIn + InMail)


========================================
OUTPUT REQUIRED
========================================

Provide:

1. Final system architecture diagram
2. Detailed module-level architecture
3. Data flow diagram
4. Database schema design
5. Queue workflow
6. Folder structure
7. API contract definitions
8. Step-by-step execution plan
9. Recommended libraries
10. Deployment architecture suggestion

Do NOT write implementation code yet.
Focus on architecture and execution planning only.