# K6 KT Guide

## Purpose of This Repository

This repository contains API performance test scripts written in JavaScript for `k6`.

Its goal is to validate how different business modules behave under different traffic patterns:

- `smoke`: quick health validation
- `load`: expected user load
- `stress`: heavy load beyond normal capacity
- `soak`: long-duration stability testing

The scripts mostly target the Smaket pre-production APIs at:

- `https://api-preprod.smaketsolutions.com`

This guide is written so that a junior engineer can:

- understand the project structure
- understand how a K6 script works
- run existing scripts safely
- trace the code flow module by module
- add new test cases with the same pattern

## What Is K6

`k6` is a performance testing tool.

In this project, each script simulates API users by:

1. logging in
2. collecting access tokens
3. preparing request payloads
4. calling one or more APIs
5. validating responses using checks and thresholds

At a code level, most K6 scripts in this repo follow this lifecycle:

1. `options`
   Defines how many virtual users run and for how long.
2. `setup()`
   Runs once before the test starts and usually prepares tokens.
3. `default()`
   Runs for each virtual user iteration and contains the main test flow.
4. `check()`
   Validates response status or response body.
5. `sleep()`
   Adds think time between iterations when needed.

## Repository Structure

```text
K6/
|-- common/
|   |-- auth.js
|   |-- config.js
|   |-- *.api.js
|
|-- data/
|   |-- users.json
|   |-- customers.json
|   |-- *.js
|
|-- smoke/
|-- load/
|-- stress/
|-- soak/
|
|-- reports/
|-- Extra/
|-- parse-run.js
|-- README.md
|-- K6_KT_GUIDE.md
```

### Folder-by-Folder Meaning

#### `common/`

Shared reusable code lives here.

- `auth.js`: logs in users and returns tokens
- `config.js`: keeps base URL and reusable endpoint constants
- `branchManagement.api.js`: wrapper for branch creation API
- `productManagement.api.js`: wrappers for product creation and pricing APIs
- `inventory.api.js`: wrapper for opening stock API
- `quotation.api.js`: wrappers for quotation APIs
- `proforma.api.js`: wrappers for proforma APIs
- `stockTransfer.api.js`: wrappers for stock transfer APIs

This folder is the closest thing the repo has to a shared framework layer.

#### `data/`

Static or generated input data lives here.

- `users.json`: usernames and passwords used for login
- `customers.json`: sample customer master data
- `product.config.js`: product payload generator
- `branchData.js`: branch payload generator helpers
- `stockTransferData.js`: stock transfer request builder

#### `smoke/`

Very small validation runs.

Use these when you want to confirm that:

- login works
- endpoint is reachable
- one happy-path API call succeeds

Typical characteristics:

- `vus: 1`
- `iterations: 1`
- minimal payload
- minimal duration

#### `load/`

Tests normal expected traffic.

Typical characteristics:

- gradual ramp-up
- fixed target concurrency
- thresholds for response time and failure rate

#### `stress/`

Tests how the system behaves above normal capacity.

Typical characteristics:

- aggressive ramp-up
- much higher VU count
- intentionally pushes the API harder

#### `soak/`

Tests stability over long durations.

Typical characteristics:

- moderate VUs
- long runtime
- used to reveal slow degradation, token expiry issues, memory leaks, or DB saturation

#### `reports/`

Generated output and analysis files live here.

Examples present in the repo:

- HTML reports
- `run.json`
- `user-product-map.json`

#### `Extra/`

Looks like a scratch or additional script area. Treat it as non-core unless the team confirms it is still actively used.

## Core Building Blocks

## 1. Authentication Flow

The main shared login helper is in [common/auth.js](/d:/Eclipse/K6/common/auth.js).

What it does:

1. loads users from `data/users.json` using `SharedArray`
2. loops through every user
3. calls `/api/Account/validatelogin`
4. extracts `AccessToken`
5. returns an array of tokens

Important understanding:

- `SharedArray` is used so user data is loaded once and shared efficiently
- many scripts assume token order matches user order
- if login fails for all users, the helper throws an error

### Why `SharedArray` Matters

`SharedArray` is a K6 optimization.

Without it, every VU may separately read the same data file. With it, the file is loaded once and reused, which reduces memory overhead.

## 2. Configuration Layer

The shared endpoint constants are in [common/config.js](/d:/Eclipse/K6/common/config.js).

This file defines:

- `BASE_URL`
- `HEADERS`
- grouped endpoints under `API`

Why this matters:

- reduces repeated hardcoding
- makes endpoint updates easier
- standardizes headers

Note:

Not every script uses `config.js` yet. Some still hardcode URLs directly.

## 3. API Wrapper Layer

The `*.api.js` files in `common/` act as helper libraries around raw HTTP requests.

This is useful because it:

- keeps main test scripts shorter
- makes common request shapes reusable
- separates test flow from low-level API calling logic

Example:

- `branchManagement.api.js` exposes `createBranch(token, payload)`
- `productManagement.api.js` exposes `addProduct()`, `addProductCost()`, `addOrgProductCost()`
- `inventory.api.js` exposes `addOpeningStock()`

When onboarding a junior, explain that these files are the reusable service layer of the performance test suite.

## Understanding the Main Script Pattern

A large part of this repo follows this template:

```javascript
export const options = { ... };

export function setup() {
  const tokens = loginAllUsers();
  return { tokens };
}

export default function (data) {
  const token = data.tokens[...];

  const payload = { ... };

  const res = someApi(token, payload);

  check(res, {
    'request succeeded': r => r.status === 200,
  });

  sleep(1);
}
```

### How to Read This Pattern

- `options` controls load behavior
- `setup()` prepares shared state
- `default()` is the user journey
- `token` represents the logged-in user identity
- `payload` represents business input
- `check()` validates correctness
- `sleep()` simulates user think time

## Code Walkthrough by Module

## A. Branch Management

Relevant files:

- [common/branchManagement.api.js](/d:/Eclipse/K6/common/branchManagement.api.js)
- [smoke/branchManagement.smoke.js](/d:/Eclipse/K6/smoke/branchManagement.smoke.js)
- [load/branchManagement.load.js](/d:/Eclipse/K6/load/branchManagement.load.js)
- [stress/branchManagement.stress.js](/d:/Eclipse/K6/stress/branchManagement.stress.js)
- [soak/branchManagement.soak.js](/d:/Eclipse/K6/soak/branchManagement.soak.js)

### Flow

1. `setup()` logs in all users
2. `default()` picks one token
3. corresponding username is read from `users.json`
4. unique branch data is generated using `__VU`, `__ITER`, and `Date.now()`
5. `createBranch()` sends the POST request
6. script logs the created branch ID

### Why Uniqueness Is Added

Branch name, short name, email, and phone are made unique to avoid:

- duplicate data collisions
- backend validation failures
- repeated test data conflicts

### Branch Test Variants

- smoke: 4 VUs, 4 iterations
- load: stage-based moderate traffic
- stress: higher peak traffic
- soak: long steady traffic

The business logic is almost the same; only load profile changes.

## B. Product Management

Relevant files:

- [common/productManagement.api.js](/d:/Eclipse/K6/common/productManagement.api.js)
- [common/inventory.api.js](/d:/Eclipse/K6/common/inventory.api.js)
- [data/product.config.js](/d:/Eclipse/K6/data/product.config.js)
- [smoke/productManagement.smoke.js](/d:/Eclipse/K6/smoke/productManagement.smoke.js)

### Flow

1. all users log in through `setup()`
2. each VU gets one token
3. `generateProduct()` creates a unique product payload
4. `addProduct()` creates the product
5. `addProductCost()` sets product cost values
6. `addOrgProductCost()` sets organization-specific cost values
7. `addOpeningStock()` creates opening stock

This is a good example of a multi-step business transaction, not just a single API hit.

### Key Learning for Junior Engineers

One business test may require several dependent APIs in sequence. In performance scripts, the response of one API often becomes the input for the next.

Here:

- `productId` from product creation is required by later APIs

## C. Cart

Relevant files:

- [load/cart.load.js](/d:/Eclipse/K6/load/cart.load.js)
- [stress/cart.stress.js](/d:/Eclipse/K6/stress/cart.stress.js)
- [soak/cart.soak.js](/d:/Eclipse/K6/soak/cart.soak.js)
- [smoke/cart.smoke.js](/d:/Eclipse/K6/smoke/cart.smoke.js)

### Flow

The cart scripts mostly:

1. log in
2. generate unique cart identifiers
3. call `/api/SaleOrderDetails/AddCartDetails`
4. validate success and returned `CartId`

### Important Observations

- some cart scripts use all users
- some use only a single hardcoded user
- the unique cart number pattern prevents duplicate creation failures

This is a good repo example of how the same API can be tested under smoke, load, stress, and soak patterns.

## D. Quotation

Relevant files:

- [common/quotation.api.js](/d:/Eclipse/K6/common/quotation.api.js)
- [smoke/quotation.smoke.js](/d:/Eclipse/K6/smoke/quotation.smoke.js)
- [load/quotation.load.js](/d:/Eclipse/K6/load/quotation.load.js)
- [stress/quotation.stress.js](/d:/Eclipse/K6/stress/quotation.stress.js)
- [soak/quotation.soak.js](/d:/Eclipse/K6/soak/quotation.soak.js)

### Flow

1. log in
2. search products
3. search customers
4. build quotation payload
5. create quotation
6. optionally fetch quotation again by `InvoiceId`
7. optionally fetch organization details

This module shows a realistic workflow where a script does lookup APIs before performing the create API.

## E. Proforma

Relevant files:

- [common/proforma.api.js](/d:/Eclipse/K6/common/proforma.api.js)
- [smoke/proforma.smoke.js](/d:/Eclipse/K6/smoke/proforma.smoke.js)
- [load/proforma.load.js](/d:/Eclipse/K6/load/proforma.load.js)
- [stress/proforma.stress.js](/d:/Eclipse/K6/stress/proforma.stress.js)
- [soak/proforma.soak.js](/d:/Eclipse/K6/soak/proforma.soak.js)

### Flow

Very similar to quotation:

1. log in
2. search product
3. search customer
4. create proforma invoice

This is helpful for teaching reuse because the structure is almost the same as quotation, but endpoints differ.

## F. Stock Transfer

Relevant files:

- [common/stockTransfer.api.js](/d:/Eclipse/K6/common/stockTransfer.api.js)
- [data/stockTransferData.js](/d:/Eclipse/K6/data/stockTransferData.js)
- [load/stockTransfer.load.js](/d:/Eclipse/K6/load/stockTransfer.load.js)
- [stress/stockTransfer.stress.js](/d:/Eclipse/K6/stress/stockTransfer.stress.js)
- [soak/stockTransfer.soak.js](/d:/Eclipse/K6/soak/stockTransfer.soak.js)

### Flow

1. log in
2. search for transferable product details
3. build stock transfer payload from returned product
4. initiate transfer
5. fetch transfer list

### Key Learning

This module shows data chaining clearly:

- API response from search is parsed
- first product is selected
- the product object is passed to `buildPayload(product)`
- that payload is then used for transfer initiation

## G. Sales Invoice

Relevant files:

- [smoke/salesInvoice.smoke.js](/d:/Eclipse/K6/smoke/salesInvoice.smoke.js)
- [load/salesInvoice.load.js](/d:/Eclipse/K6/load/salesInvoice.load.js)
- [stress/salesInvoice.stress.js](/d:/Eclipse/K6/stress/salesInvoice.stress.js)
- [soak/salesInvoice.soak.js](/d:/Eclipse/K6/soak/salesInvoice.soak.js)

### Flow

In the smoke flow:

1. create billing transaction
2. extract `TransactionId`
3. do bill payment
4. fetch invoice by transaction ID
5. fetch invoice list

This is one of the most complete end-to-end business flows in the repo.

## How the Load Types Differ

When giving KT, make sure the junior understands that the same business API is not the same as the same test objective.

### Smoke Test

Goal:

- basic confidence that the API is alive

Usually:

- very small VU count
- short runtime
- narrow checks

### Load Test

Goal:

- validate expected production-like traffic

Usually:

- moderate concurrency
- thresholds on latency and failures

### Stress Test

Goal:

- discover breaking point

Usually:

- high concurrency
- more aggressive ramp-up

### Soak Test

Goal:

- discover slow stability issues over time

Usually:

- moderate concurrency
- long duration

## Important K6 Concepts Used in This Repo

### `__VU`

Built-in K6 variable for current virtual user number.

Used to:

- map user to token
- generate unique IDs

### `__ITER`

Built-in K6 variable for current iteration number.

Used with `__VU` and `Date.now()` to avoid duplicate payload values.

### `setup()`

Used in many scripts to avoid logging in on every single iteration.

This improves:

- realism
- speed
- reduced authentication noise

### `check()`

Used for functional validation during performance tests.

Examples:

- response status is `200`
- `AccessToken` exists
- `CartId` exists

### `thresholds`

Used to define success criteria for performance.

Examples in the repo:

- `p(95)<1000`
- `rate<0.01`

Meaning:

- 95th percentile response time must be below 1000 ms
- failure rate must stay below 1%

## How to Run Scripts

Typical command pattern:

```powershell
k6 run smoke/login.smoke.js
```

More examples:

```powershell
k6 run smoke/branchManagement.smoke.js
k6 run load/cart.load.js
k6 run stress/branchManagement.stress.js
k6 run soak/branchManagement.soak.js
```

If you want JSON output for post-processing:

```powershell
k6 run --out json=reports/run.json load/cart.load.js
```

Then `parse-run.js` can be used to convert selected logged records into `reports/user-product-map.json`.

## Understanding `parse-run.js`

File: [parse-run.js](/d:/Eclipse/K6/parse-run.js)

Purpose:

- reads `reports/run.json`
- parses line-by-line JSON entries
- filters records where `type === 'log'`
- keeps only entries that have `data.username`
- writes the result to `reports/user-product-map.json`

This is not part of the K6 execution itself. It is a post-processing helper for run output analysis.

## Recommended KT Sequence for a Junior

Use this order when teaching:

1. Start with `smoke/login.smoke.js`
   This teaches raw login, `options`, `SharedArray`, and `check`.
2. Move to `common/auth.js`
   This teaches reusable login abstraction.
3. Study `smoke/branchManagement.smoke.js`
   This teaches `setup()`, token reuse, payload creation, and helper APIs.
4. Compare branch smoke vs load vs stress vs soak
   This teaches that business flow stays similar while load model changes.
5. Study `smoke/productManagement.smoke.js`
   This teaches multi-step API chaining.
6. Study `load/quotation.load.js`
   This teaches lookup APIs plus create APIs.
7. Study `smoke/salesInvoice.smoke.js`
   This teaches a more complete end-to-end transaction flow.

## How to Add a New Script

Use this checklist:

1. Identify the business API flow.
2. Check whether a shared helper already exists in `common/`.
3. If not, create a new `*.api.js` wrapper in `common/`.
4. Keep environment constants in `common/config.js` where possible.
5. Put reusable payload generators in `data/` if they are shared.
6. Start with a `smoke` script first.
7. After smoke is stable, create `load`, `stress`, and `soak` variants if needed.
8. Add `check()` validations for both status and key response fields.
9. Add uniqueness in payload values if backend rejects duplicates.
10. Prefer `setup()` for login if repeated auth is unnecessary.

## Suggested Coding Standards for This Repo

These are not fully enforced yet, but they should be followed going forward.

### Prefer shared config over hardcoded URLs

Better:

- use `BASE_URL`
- use `API.<NAME>`

Avoid:

- repeating full URLs inside many scripts

### Keep business flow in the test file and raw HTTP in `common/`

Better separation:

- test file explains scenario
- API file performs request details

### Use unique test data

Prefer:

- `Date.now()`
- `__VU`
- `__ITER`

This prevents duplicate failures.

### Validate more than HTTP status when needed

Prefer checks like:

- ID was returned
- token exists
- transaction ID exists

### Avoid logging too much in large load tests

Heavy `console.log()` under high concurrency can:

- slow the run
- make output noisy
- enlarge report files

## Current Gaps and Things to Be Careful About

This section is important for KT because the junior should understand both usage and limitations.

### 1. Hardcoded environment values exist

Examples across the repo include:

- full API URLs
- `ParentId`
- `CustmerId`
- `ProductID`
- batch numbers
- branch/location IDs

This means scripts are tied to a particular environment and seed data.

### 2. Some modules are standardized better than others

For example:

- quotation and proforma reuse `config.js`
- some cart and billing scripts still call raw URLs directly

### 3. Credentials are stored in `data/users.json`

This is convenient for testing but sensitive from a security perspective.

### 4. Some files may be incomplete or experimental

For example, `smoke/stockTransfer.smoke.js` appears empty in the current repo snapshot.

### 5. README is not the real source of project knowledge

The original `README.md` was a placeholder, which is why this KT guide is needed.

## What a Junior Should Be Able to Explain After Studying This

By the end of KT, the junior should be able to explain:

- what K6 is used for
- difference between smoke, load, stress, and soak
- how `options`, `setup`, and `default` work
- why `SharedArray` is used
- how login tokens are generated and reused
- how payload uniqueness is maintained
- how API wrapper files in `common/` are used
- how one business flow can span multiple APIs
- how to create a new script in the same repo style

## Practical Homework for the Junior

These are good exercises after KT:

1. Run `smoke/login.smoke.js` and explain every line.
2. Run `smoke/branchManagement.smoke.js` and explain how user mapping works.
3. Compare `load/branchManagement.load.js` and `soak/branchManagement.soak.js`.
4. Trace `productManagement.smoke.js` from product creation to opening stock.
5. Move one hardcoded URL from a script into `common/config.js`.
6. Add one new `check()` to an existing script.

## Summary

This repository is a K6 API performance suite organized by test type and business module.

The most important mental model is:

- `common/` contains reusable logic
- `data/` contains test data and payload builders
- `smoke/load/stress/soak` contain scenario-specific execution scripts
- each script is a combination of load model plus business flow

If a junior understands `auth.js`, one branch script, one product script, and one quotation or billing flow, they will be able to work productively in this repo.
