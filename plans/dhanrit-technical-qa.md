# Dhanrit: Technical Questions & Answers (Startup Wars Blueprint Round)

---

## 03: How it works in the background

### Question: What are the parts it is made of?

**Ans:**
1. **Merchant app (Android):** digital khata, add customers, record udhaar and payments.
2. **Customer consent via OTP / WhatsApp link:** the customer does not need to install any app.
3. **Backend server + database:** each shop's khata is stored privately and separately.
4. **Reminder service:** automatic SMS / WhatsApp reminders before the due date.
5. **Insight engine:** turns repayment history into a simple Green / Yellow / Red indicator.

---

### Question: What happens, step by step, when someone uses it?

**Ans:**
1. The merchant signs up with a phone OTP.
2. The merchant adds a customer (name + phone). The customer gets an OTP / link and gives consent.
3. The merchant records udhaar (amount, due date). The customer gets an SMS for every entry, so they can dispute a wrong one.
4. Reminders go out automatically before the due date. Payments are marked when received.
5. The system updates the customer's repayment pattern (on time vs late).
6. When a new shop checks this customer, it sees only an indicator, for example "Mostly on time, based on 4 shops". It never sees amounts or shop names.
7. The customer can withdraw consent at any time.

---

### Question: What does it need to run?

**Ans:**
- **Merchant:** any Android phone with internet. The app works offline and syncs later.
- **Customer:** any basic phone that can receive SMS.
- **Our side:** a cloud server, a PostgreSQL database, and an SMS / WhatsApp provider for OTPs and reminders.

---

### Question: Draw it once, simply.

**Ans:**

```
 [Merchant App] ──udhaar / payment──▶ [Backend API] ──▶ [Database]
       ▲                                   │   (each shop's khata
       │ indicator                         │    kept separate, private)
       │ (Green / Yellow / Red)            ▼
       └────────────────────────── [Insight Engine]
                                           │
 [Customer phone] ◀── OTP, consent, reminders ── [SMS / WhatsApp]
```

---

### Question: How do you keep each shop's data private?

**Ans:**
- **Separate data per shop:** every entry is tied to its shop, and no shop can read another shop's khata.
- **Only the indicator is shared:** the server works out the on-time percentage and average delay itself. Raw amounts and transactions never leave the shop.
- **At least 3 shops before showing an indicator:** with data from only one shop, people could guess which shop it came from.
- **Consent log:** we record who gave consent, to whom, when, and when it was withdrawn (needed for DPDP Act compliance).

---

## 05: How you earn

### Question: What does it cost you to serve one customer?

**Ans:**
The main cost is SMS / WhatsApp messages (OTPs and reminders). At the start, the server cost for each merchant is very low.

**Cost per merchant per month ≈ (messages per month × price per message) + a small share of server cost**

> Note: fill in the price per message from your SMS / WhatsApp provider's actual rates.

---

## 09: What you have done so far

### Question: What is built and working?

**Ans:**
No working app yet. We have UI designs for the merchant app and the customer consent flow. The next step is to build the first working version.

---

## 12: What could go wrong

### Question: What is the biggest technical risk?

**Ans:**

| Risk | What we would do |
|---|---|
| A merchant enters fake udhaar to damage a customer's record | The customer gets an SMS for every entry, and disputed entries are left out of the indicator |
| Data leak or hacking | Data is encrypted, each shop's data is kept separate, and only the indicator is ever shared |
| No internet at the shop | Offline mode that syncs once the shop is back online |
| Data protection law (DPDP Act) | A consent log, a delete-my-data option, and a legal check before launch |

---

## Tech stack, hosting & cost

### Our tech stack

| Layer | Technology |
|---|---|
| Backend | **Node.js + Hono.js** (TypeScript) |
| Database | **PostgreSQL** (Amazon RDS) |
| DB access + validation | Drizzle ORM + Zod |
| Hosting | **AWS, Mumbai region (ap-south-1)** |
| Merchant app | React Native (Expo), Android first |
| OTP / reminders | MSG91 (SMS) + Meta WhatsApp Cloud API |
| Push notifications | Firebase Cloud Messaging (free) |

---

### Why Node.js + Hono.js

- **Node.js:** one language (TypeScript) for the app and the backend, it handles lots of small requests well, and it has ready libraries for MSG91, WhatsApp and AWS.
- **Hono.js:** lightweight and fast, with TypeScript built in. The same code runs on a Node server today and can move to AWS Lambda later by changing only the entry file.

---

### Why PostgreSQL and not MongoDB

**In one line:** Dhanrit keeps a record of **money**, so the database has to be **strict and accurate**. PostgreSQL is strict by default. MongoDB is flexible by default.

**A simple way to picture it:**
- **PostgreSQL is like a printed khata register.** Every page has fixed columns (date, customer, amount, paid / unpaid), and you can't write in the wrong column.
- **MongoDB is like a file folder of loose papers.** You can write anything on any paper. That's great for notes, but risky for a money ledger, where one wrong entry breaks the hisaab.

#### Reason 1: Money is never saved half-way

**What happens:** a customer pays ₹500. Two things must happen together:
1. Save the payment entry.
2. Reduce the customer's balance by ₹500.

If the server crashes after step 1, the payment is recorded but the balance is still high, and the hisaab is wrong.

- **PostgreSQL:** both steps run inside one **transaction**. Either both happen or neither does. This is PostgreSQL's default behaviour and has been tested for decades.
- **MongoDB:** supports transactions too, but they were added later and need an extra setup (a replica set).

#### Reason 2: Our data is connected

```
Merchant ──< Khata entry >── Customer
                                │
                             Consent ──> Merchant
```

Every khata entry belongs to one merchant and one customer, and every consent links one customer to one merchant.

- **PostgreSQL:** **foreign keys** link the tables. The database itself refuses an entry for a customer that doesn't exist.
- **MongoDB:** doesn't check these links. Our code has to do it every time, and if one check is missed, broken data gets in.

#### Reason 3: The database blocks wrong data, even if our code has a bug

We can lock rules inside PostgreSQL:
- `CHECK (amount > 0)`: nobody can save a ₹0 or negative udhaar.
- `UNIQUE (customer, merchant)`: only one consent record per customer–shop pair.

- **PostgreSQL:** these rules are always on, so even buggy code can't save bad data.
- **MongoDB:** validation rules can be added, but they are optional and off by default.

#### Reason 4: The repayment score is easy to calculate

The insight engine asks questions like *"What % of this customer's udhaar was paid on time, across how many shops?"*

- **PostgreSQL:** one short SQL query (`COUNT`, `AVG`, `GROUP BY`).
- **MongoDB:** needs a longer "aggregation pipeline" that is harder to write and check.

#### Reason 5: Privacy is enforced by the database

Our promise is that **each shop sees only its own khata**.

- **PostgreSQL:** **Row-Level Security** sets the rule "a merchant can read only their own rows" inside the database. Even a bug in the API can't leak another shop's data.
- **MongoDB:** has no built-in rule like this, so it must be handled in app code.

#### "But MongoDB is flexible, isn't it?"

Yes, and PostgreSQL can do that too. Its **`JSONB`** column stores free-form data (like optional notes or extra details) the same way MongoDB does. With PostgreSQL we get **strict rules for money** plus **flexibility where we need it**.

MongoDB is a good choice when data has no fixed shape and records aren't linked, like activity logs or product catalogs. Dhanrit's core data is the opposite: fixed shape, strongly linked, and about money.

#### Quick comparison

| What Dhanrit needs | PostgreSQL ✅ | MongoDB |
|---|---|---|
| Payment + balance saved together | Transactions by default | Possible, needs extra setup |
| Entries always linked to a real customer / shop | Foreign keys | Checked by hand in code |
| Block wrong amounts, duplicate consent | `CHECK` / `UNIQUE`, always on | Optional validation |
| Repayment score | Short SQL query | Long aggregation pipeline |
| Each shop sees only its own data | Row-Level Security | App code only |
| Flexible extra fields | `JSONB` | Yes |

**Bottom line:** for a money ledger, a database that **stops mistakes by itself** is safer than one that trusts our code to never make one. That's why we chose PostgreSQL.

---

### AWS hosting setup

```
[Merchant App] ──HTTPS──▶ [EC2: Node.js + Hono] ──▶ [RDS PostgreSQL]
                                 │                       │
                                 │                 backups ──▶ [S3]
                                 ├──▶ MSG91 (OTP / SMS)
                                 └──▶ Meta WhatsApp API (reminders)
          (all in AWS Mumbai · keys in Secrets Manager · logs in CloudWatch)
```

| AWS service | What it does |
|---|---|
| EC2 | Runs the Hono API server |
| RDS for PostgreSQL | Managed database with automatic backups |
| S3 | Backup copies and files |
| Secrets Manager | Stores API keys (MSG91, WhatsApp, DB password) |
| CloudWatch | Logs and alerts |

Why not start on Lambda: Lambda + Postgres needs RDS Proxy to manage connections, which is an extra service. One small always-on EC2 server is simpler, and Hono makes it easy to move to Lambda later.

---

### Services needed to go live

9 in total: 5 on AWS and 4 outside it.

| # | Service | Required? |
|---|---|---|
| 1 | AWS EC2 | ✅ |
| 2 | AWS RDS PostgreSQL | ✅ |
| 3 | AWS S3 | ✅ (backups) |
| 4 | AWS Secrets Manager | ✅ |
| 5 | AWS CloudWatch | ✅ |
| 6 | Google Play Console | ✅ |
| 7 | MSG91 + DLT registration | ✅ (OTP) |
| 8 | Meta WhatsApp Cloud API | Recommended (about half the cost of SMS) |
| 9 | Firebase Cloud Messaging (push notifications) | ✅ (free) |
| + | Domain (privacy policy URL for Play Store) | ✅ |

---

### Push notifications (Firebase FCM)

A push notification is a message that pops up on the phone screen **even when the app is closed**. For example:
> 📱 "Ramesh ji paid ₹500"
> 📱 "Sunita ji's ₹1,200 udhaar is due tomorrow"

**How it works:**
1. The merchant installs the app.
2. The app gets a device **token** (that phone's address) from Firebase.
3. The token is saved in our PostgreSQL database.
4. When something happens (e.g. a payment is received), the Hono backend asks Firebase Cloud Messaging (FCM) to send a message to that token.
5. FCM delivers the message to the phone.

**Why we use it:**

| Benefit | Detail |
|---|---|
| Free | Firebase Cloud Messaging has no cost |
| Instant | The message arrives right away |
| Brings the user back | Tapping the notification opens that customer's khata directly |

**Limitation:** it only reaches phones that **have the app installed and are online**, so we use it **only for merchants**. Customers don't have the app, so they get WhatsApp / SMS.

---

### MSG91 (SMS provider)

MSG91 is an **Indian SMS service provider**. Our backend calls its API, and MSG91 delivers the SMS to the customer's phone. We can't send SMS directly through Jio or Airtel. We need a provider like MSG91 that is connected to all the operators.

**Where Dhanrit uses it:**
> 💬 "Your OTP for Dhanrit is 482913" (merchant sign-up and customer consent)
> 💬 "₹300 udhaar added at Sharma Kirana. Reply if wrong." (alert for every entry)
> 💬 "Reminder: ₹1,200 due tomorrow at Sharma Kirana"

**Why MSG91:**

| Reason | Detail |
|---|---|
| Built for India | Works with Indian operators and Indian rules |
| DLT support | Guides us through DLT setup (explained below) |
| Ready OTP system | Sending, verifying and expiring OTPs are built in |
| Low cost | ₹0.25 → ₹0.16 per SMS depending on volume. International providers cost more for India |
| WhatsApp too | SMS and WhatsApp can later be managed in one place |

**Why customers need SMS:** SMS works on **every phone**, including basic keypad phones with no internet and no app. Many kirana customers don't have a smartphone or mobile data.

---

### DLT registration

**DLT (Distributed Ledger Technology)** registration is a **TRAI rule** in India. Every business that sends SMS has to register first on a telecom operator's DLT platform. The rule exists to stop spam and fraud SMS.

**Without DLT registration, operators block our SMS and they never reach the customer.**

**What we register:**

| Step | What it is | Dhanrit example |
|---|---|---|
| 1. Entity | The company / business, with documents | Dhanrit's company |
| 2. Header (Sender ID) | The 6-letter name shown as the SMS sender | `DHANRT` |
| 3. Templates | The format of every SMS, approved in advance | `Your OTP for Dhanrit is {#var#}` |

**Templates:** we can't send free-form text. Every message format is approved in advance, and only the variables (OTP, amount, shop name) change.

**Cost and time:** ₹0 – ₹5,900, paid once, depending on the operator. Approval can take a few days, so **start it before launch**.

---

### How push, WhatsApp and SMS work together

| Who receives it | Channel | Cost |
|---|---|---|
| **Merchant** (has the app) | 📱 Push notification (Firebase FCM) | ₹0 |
| **Customer** (no app) | 💬 WhatsApp (cheaper) or SMS (MSG91 + DLT, works on any phone) | ₹0.115 – ₹0.25 per message |
| **OTP** (sign-up, consent) | 💬 SMS via MSG91 | ~₹0.16 – ₹0.25 per SMS |

**Simple rule:** use push (free) wherever the app is installed, and WhatsApp / SMS wherever it isn't.

---

### Cost breakdown

> Assumptions: $1 ≈ ₹88. Each shop sends about 100 messages a month (10 consent OTPs, 60 entry alerts, 30 reminders). Prices checked in December 2026 and GST is extra unless stated. Confirm the final AWS numbers in the AWS Pricing Calculator for the Mumbai region.

#### One-time cost

| Item | Cost |
|---|---|
| Google Play developer account | $25 (~₹2,200) |
| DLT registration (needed to send SMS in India) | ₹0 – ₹5,900, depending on the operator |
| Domain | ~₹1,000 / year (estimate) |
| **Total** | **~₹4,000 – ₹9,000** |

#### AWS unit prices

| AWS item | Rate | Monthly (24×7) |
|---|---|---|
| EC2 t4g.small (2 vCPU, 2 GB), Mumbai | $0.0112 / hour | ~$8.2 |
| EC2 disk (EBS, 20 GB) | ~$0.08–0.09 / GB-month | ~$2 |
| Public IPv4 address | $0.005 / hour | ~$3.65 |
| RDS PostgreSQL db.t4g.micro (2 GB) | $0.016 / hour* | ~$11.7 |
| RDS PostgreSQL db.t4g.small (2 GB) | $0.032 / hour* | ~$23.4 |
| RDS storage (gp3) | $0.115 / GB-month* | 20 GB ≈ $2.3 |
| S3 Standard | $0.023 / GB-month* | 10 GB ≈ $0.25 |
| Secrets Manager | $0.40 / secret / month | 5 secrets = $2 |
| CloudWatch Logs | $0.50 / GB ingested* | ~$1 |

\* These rates are AWS's default-region list prices. Mumbai prices can be slightly different.

#### Monthly AWS cost by stage

| Item | Pilot (50 shops) | Growth (500 shops) |
|---|---|---|
| EC2 | t4g.small ~$8.2 | t4g.medium ~$16.4 (estimate) |
| EBS + IPv4 | ~$5.7 | ~$5.7 |
| RDS PostgreSQL | db.t4g.micro ~$11.7 | db.t4g.small ~$23.4 |
| RDS storage | 20 GB ~$2.3 | 50 GB ~$5.8 |
| S3 + Secrets + CloudWatch | ~$3.3 | ~$5 |
| **AWS total** | **~$31 (~₹2,750)** | **~$56 (~₹5,000)** |

At 5,000 shops you would need 2 servers + a load balancer + Multi-AZ RDS. That comes to roughly ~$150–250/month (estimate, not checked).

#### Messaging prices (outside AWS)

| Service | Rate |
|---|---|
| MSG91 SMS | ₹0.25 (5k pack) → ₹0.18 (30k) → ₹0.16 (9.6 lakh) per SMS + 18% GST |
| WhatsApp utility / OTP (Meta, from 1 Oct 2026) | ₹0.115 per message + 18% GST |
| WhatsApp marketing | ₹0.8631 per message (avoid) |
#### Firebase (push notifications)

| Firebase item | Cost |
|---|---|
| Cloud Messaging (FCM): push notifications to the merchant app | **₹0**: no cost on both the Spark (free) and Blaze plans |
| Crashlytics (app crash reports), optional | ₹0: also on Firebase's no-cost list |
| Firebase project setup | ₹0: the Spark plan needs no payment method |

Push notifications only reach people who have the app installed, which means **merchants**. Customers have no app, so they still need WhatsApp / SMS. Sending every merchant-side alert by push (payment received, reminder sent, new consent) instead of SMS keeps that part of the bill at ₹0.

#### Total monthly cost (AWS + messaging + Firebase)

| Stage | Shops | Messages / month | Messaging (WhatsApp → SMS) | AWS | Firebase FCM | **Total / month** |
|---|---|---|---|---|---|---|
| Pilot | 50 | 5,000 | ₹680 – ₹1,475 | ~₹2,750 | ₹0 | **~₹3,400 – ₹4,200** |
| Growth | 500 | 50,000 | ₹6,800 – ₹10,000 | ~₹5,000 | ₹0 | **~₹12,000 – ₹15,000** |
| Scale | 5,000 | 5,00,000 | ₹68,000 – ₹1,00,000 | ~₹13,000 – ₹22,000 (estimate) | ₹0 | **~₹81,000 – ₹1.2 lakh** |

**Key point:** messages make up most of the cost, not AWS. Sending one daily summary per customer instead of an alert for every entry cuts this cost a lot. At pilot scale, about 6 months of running costs come to **~₹25,000 + one-time ~₹9,000**, so most of the grant can go to development and field work.

**Sources:** aws.amazon.com (EC2 on-demand, RDS PostgreSQL, VPC IPv4, Lightsail), devzero.io (t4g.small Mumbai rate), selfhost.dev (RDS breakdown), msg91.com/in/pricing/sms, Meta WhatsApp INR rate card (via wapi.to), 2createapps.com (Play fee), msg24.in (DLT fee), firebase.google.com/pricing (FCM no-cost).
