# Design: Verified Purchaser Ratings and Reviews (Agentic-SDLC-test/ecommerce-react-native-example#1)

> Linked Jira Epic: [Agentic-SDLC-test/ecommerce-react-native-example#1](https://github.com/Agentic-SDLC-test/ecommerce-react-native-example/issues/1)
> Business spec: v1 (submitted 2026-12-06 by dc31eacd-6d15-4803-a012-51e493cd60f6)
> Architect: ALORA design agent

## Architecture overview

### Problem essence and value

Let verified purchasers rate and review products, show aggregate social proof on the product detail page, and give administrators lightweight moderation. Implicit requirements Ideation left open: how "verified" is computed server-side, how hidden reviews affect aggregates, and who can see a hidden review (the owner, so an edit never creates a duplicate).

### Scope and boundaries

- **In scope**: review endpoints and rules in the mock server; matching review methods in `@agentic-sdlc-test/easybuy-api-client`; app API re-exports; a review section on `ProductDetailScreen`; an admin moderation screen; the same endpoints in `ecommerce-backend-node-example`; tests.
- **Out of scope**: photo/video reviews, helpfulness voting, replies, sorting and filtering (newest first only), pre-publication approval, notifications to customers.
- **Conservative-reuse stance**: the single-stack navigator, `api/index.js` re-export pattern, flat URL contract with `x-auth-token`, `{ success, message, data }` envelope and the `authMiddleware`/`adminMiddleware` of `mock-server/server.js` are reused unchanged. Orders are the only purchase signal (no new order fields). `ProductDetailScreen` is extended in place; review UI lives in new components under `components/`.

### High-level architecture

The app is screens → `api/index.js` (re-exporting the first-party client) → HTTP API. Reviews follow the same flow. The server owns every rule: purchase verification (an order of the caller containing the product), one-review-per-(user, product), edit-in-place, visibility, and aggregate computation. The client never computes eligibility itself; it asks `GET /review-eligibility` and renders the result. The mock server mirrors the production backend (`ecommerce-backend-node-example`, Express + Mongoose, controller/route/model layering), so both get the same routes.

```mermaid
flowchart LR
  PDS[ProductDetailScreen + ReviewSection] --> API[api/index.js]
  ARS[ViewReviewsScreen admin] --> API
  API --> CLI[easybuy-api-client]
  CLI -->|x-auth-token| SRV[mock-server / backend]
  SRV --> ORD[(orders)]
  SRV --> REV[(reviews)]
```

### Key design decisions

- **Reactive moderation, immediate publish** — avoids an approval queue; assumption from the business spec, recorded in Rollout.
- **Rating required (integer 1–5), comment optional (max 500 chars)** — maximizes participation; business-spec assumption.
- **Verified = the caller has at least one order containing the product** (any order status), the only signal today. Every stored review is therefore `verifiedPurchase: true`; the field is still returned so the badge is data-driven.
- **Hide vs remove** — hide sets `hidden: true` (reversible, toggle); remove deletes the record permanently. After removal the customer may submit a new review.
- **Server-computed aggregates** returned with the list in one call (`GET /reviews`), excluding hidden reviews.
- **Dedicated eligibility endpoint** so the UI shows a clear reason (BR-7) without fetching orders.
- **Mutations via GET for admin actions** follow the existing convention (`/delete-product`, `/admin/order-status`); the shopper write is a `POST`.

### Alternatives considered

- **Compute eligibility in the app from `getOrders()`** — rejected: trivially bypassed, duplicates rules; the server must enforce it anyway.
- **Embed reviews inside the product object** — rejected: bloats `GET /products`, and the production `product` model is shared by list screens.
- **Pre-approval queue** — rejected for first release (admin queue, delay).

## Affected repositories

- **Agentic-SDLC-test/ecommerce-react-native-example** (branch `main`, type `primary`) — review UI, admin screen, API re-exports, mock-server routes, tests.
- **Agentic-SDLC-test/easybuy-api-client** (branch `main`, type `dependency`) — add review paths and client methods; bump version to `0.2.0`.
- **Agentic-SDLC-test/ecommerce-backend-node-example** (branch `main`, type `dependency`) — add the `review` model, controller and routes mirroring the mock server.

### Cross-repository impact (approved)

_Decided by hhamid35 on 2026-12-06. Written by ALORA from the classified required changes; a new decision rewrites everything down to the closing line, so keep your own notes outside it._

| Repository | Role | Branch | Changes |
| --- | --- | --- | --- |
| [`Agentic-SDLC-test/ecommerce-react-native-example`](https://github.com/Agentic-SDLC-test/ecommerce-react-native-example) | Primary | `Feat/864c53e1-verified-purchaser-ratings-and-revie` | C-3 Re-export the six review client methods and bump the client dependency.; C-4 Add in-memory reviews, purchase check, aggregates and six review routes to the mock server.; C-5 Add ReviewSection, RatingSummary, ReviewListItem and ReviewForm components.; C-6 Render ReviewSection on the product detail page and make the body scrollable.; C-7 Add the admin ViewReviewsScreen, register the viewreviews route and add a Dashboard entry.; C-8 Add component and screen tests for the review UI. |
| [`Agentic-SDLC-test/easybuy-api-client`](https://github.com/Agentic-SDLC-test/easybuy-api-client) | Dependency | `Feat/864c53e1-verified-purchaser-ratings-and-revie` | C-1 Add review paths, REVIEW_COMMENT_MAX_LENGTH and validateReview to the domain module.; C-2 Add getReviews, getReviewEligibility, submitReview, getAdminReviews, setReviewVisibility, removeReview to createClient and bump to 0.2.0. |
| [`Agentic-SDLC-test/ecommerce-backend-node-example`](https://github.com/Agentic-SDLC-test/ecommerce-backend-node-example) | Dependency | `Feat/864c53e1-verified-purchaser-ratings-and-revie` | C-9 Add the review Mongoose model with unique (user, productId) index.; C-10 Add review controller, routes, router mount and OpenAPI entries. |

**Evidence**

- C-1 → `Agentic-SDLC-test/easybuy-api-client`: `screens/admin/AddCategoryScreen.js:14` `import { validateCategory } from "@agentic-sdlc-test/easybuy-api-client/domain";`
- C-2 → `Agentic-SDLC-test/easybuy-api-client`: `api/index.js:1` `import { createClient } from "@agentic-sdlc-test/easybuy-api-client";`
- C-3 → `Agentic-SDLC-test/ecommerce-react-native-example`: `api/index.js` api/index.js exists in the primary
- C-4 → `Agentic-SDLC-test/ecommerce-react-native-example`: `mock-server/server.js` mock-server/server.js exists in the primary
- C-5 → `Agentic-SDLC-test/ecommerce-react-native-example`: `components/ReviewSection/ReviewSection.js` components/ReviewSection/ReviewSection.js does not exist yet; a path without an owner/name/ prefix is a new file in the primary
- C-6 → `Agentic-SDLC-test/ecommerce-react-native-example`: `screens/user/ProductDetailScreen.js:20` ProductDetailScreen is a node of the primary's code graph
- C-7 → `Agentic-SDLC-test/ecommerce-react-native-example`: `routes/Routes.js:32` Routes is a node of the primary's code graph
- C-8 → `Agentic-SDLC-test/ecommerce-react-native-example`: `__tests__/RatingSummary.test.js` __tests__/RatingSummary.test.js does not exist yet; a path without an owner/name/ prefix is a new file in the primary
- C-9 → `Agentic-SDLC-test/ecommerce-backend-node-example`: `src/models/review.model.js` src/models/review.model.js does not exist yet; a new file in Agentic-SDLC-test/ecommerce-backend-node-example
- C-10 → `Agentic-SDLC-test/ecommerce-backend-node-example`: `src/routes/index.js` src/routes/index.js exists in Agentic-SDLC-test/ecommerce-backend-node-example

_End of the cross-repository impact._

## Component-level design

### Layered architecture and dependency map

```mermaid
classDiagram
  class ProductDetailScreen { <<existing>> }
  class ReviewSection { <<new>> +productId +user }
  class RatingSummary { <<new>> +summary }
  class ReviewListItem { <<new>> +review }
  class ReviewForm { <<new>> +initialReview +onSubmit }
  class ViewReviewsScreen { <<new>> }
  class ApiIndex { <<existing>> }
  ProductDetailScreen --> ReviewSection
  ReviewSection --> RatingSummary
  ReviewSection --> ReviewListItem
  ReviewSection --> ReviewForm
  ReviewSection --> ApiIndex
  ViewReviewsScreen --> ApiIndex
```

### Extension points

- `GET /reviews` accepts `limit` now; `sort`/`rating` filters can be added later without a contract break.

### Conventions in use

- **Annotations / decorators**: none; function components with hooks, `export default`.
- **Dependency injection**: none; screens import `* as api from "../../api"` (never `fetch`, never `api/config.js`).
- **Exception handling**: API responses use `{ success: false, message }`; screens set `error` state shown through `CustomAlert`. Mock-server uses `authMiddleware`/`adminMiddleware`.
- **Input validation**: server-side validation in the route handler (400 with `message`); the form also checks rating before submit.
- **Logging**: `console.log` as elsewhere in the app; backend uses `utils/logger.js`.
- **Documentation**: short `//` comments above methods, as existing screens do; component folders contain `index.js` re-exporting the component; every interactive element gets a `testID`.
- Session identity only through `utils/session.js` (`getUser()` to read `userType`/`_id`).

### Mock server (`mock-server/server.js`)

- **Responsibility**: in-memory `reviews` array and the review routes.
- **Helpers**:
  - `hasPurchased(userId, productId): boolean` — `orders.some(o => o.user._id === userId && o.items.some(i => i.productId._id === productId))`.
  - `computeSummary(productId): { average: number, count: number, distribution: {1..5: number} }` — over non-hidden reviews; `average` rounded to 1 decimal, 0 when no reviews.
  - `publicReview(r)`: `{ _id, productId, user: { _id, name }, rating, comment, verifiedPurchase, createdAt, updatedAt }` (no email).
  - `optionalUser(req)`: resolves `x-auth-token` to a user or `null`, no 401.
- **Routes**: see API section. Seed 3 reviews: user001 on prod001 (5), user001 on prod003 (4), user002 on prod005 (3, hidden: false) — each matches a seeded order so verification holds.
- **Rules**: `POST /review` → 401 no/invalid token; 400 if `productId` unknown/missing, `rating` not an integer 1–5, or `comment` is not a string / exceeds 500 chars after trim; 403 `You can only review products you have purchased` when `!hasPurchased`; upsert by (user, productId): update `rating`, `comment`, `updatedAt` on the existing record (keeping `hidden`), else create with `_id: uuidv4()`, `hidden: false`, `verifiedPurchase: true`.

### ReviewSection (`components/ReviewSection/ReviewSection.js`)

- **Responsibility**: loads and renders reviews for a product and the submit/edit entry point.
- **Collaborators**: `api.getReviews`, `api.getReviewEligibility`, `RatingSummary`, `ReviewListItem`, `ReviewForm`, `CustomAlert`, `CustomButton`.
- **Methods**:
  - `loadReviews(): Promise<void>` — `api.getReviews(productId, 20)`; sets `summary`, `reviews`.
  - `loadEligibility(): Promise<void>` — only when a user token exists (`session.getUser()` non-null); sets `eligibility`.
  - `handleSubmit({ rating, comment }): Promise<void>` — `api.submitReview(productId, rating, comment)`; on `success` reloads both and closes the form; on failure shows `result.message`.
- **Props**: `{ productId: string }`.

### RatingSummary / ReviewListItem / ReviewForm (`components/`)

- `RatingSummary({ summary })`: average (one decimal) with 5 star icons (`Ionicons star`, `star-half`, `star-outline`), `count` label, five distribution rows (5★→1★) with proportional bar widths (`count / summary.count`).
- `ReviewListItem({ review })`: stars, reviewer name, formatted date (`date-fns` `format`), comment, and a "Verified Purchase" label with `checkmark-circle` icon when `review.verifiedPurchase`.
- `ReviewForm({ initialReview, onSubmit, submitting })`: tappable 1–5 stars, `CustomInput` multiline comment with 500-char limit and counter, `CustomButton` ("Submit review" / "Update review"). Rating required; inline error "Please select a rating".

### ViewReviewsScreen (`screens/admin/ViewReviewsScreen.js`, route `"viewreviews"`)

- **Responsibility**: admin lists all reviews (including hidden), toggles visibility, removes.
- **Methods**: `fetchReviews()` → `api.getAdminReviews()`; `handleToggle(review)` → `api.setReviewVisibility(review._id, !review.hidden)`; `handleRemove(review)` → `Alert.alert` confirm, then `api.removeReview(review._id)`; list refreshed after each action; pull-to-refresh like `ViewOrdersScreen`.
- Registered in `routes/Routes.js` as `<Stack.Screen name="viewreviews" component={ViewReviewsScreen} />`; entry added to the `DashboardScreen` option list (`title: "Reviews"`, `screenName: "viewreviews"`, review icon).

### api/index.js

Add: `export const getReviews = client.getReviews; getReviewEligibility; submitReview; getAdminReviews; setReviewVisibility; removeReview;`.

### easybuy-api-client (`src/domain/index.ts`, `src/index.ts`)

- `paths`: `reviews: "/reviews"`, `review: "/review"`, `reviewEligibility: "/review-eligibility"`, `adminReviews: "/admin/reviews"`, `reviewVisibility: "/admin/review-visibility"`, `deleteReview: "/admin/delete-review"`.
- `domain`: `export const REVIEW_COMMENT_MAX_LENGTH = 500;` and `validateReview(input: { rating: number; comment?: string }): string | null` (returns "Please select a rating" / "Comment must be 500 characters or fewer").
- client methods: `getReviews(productId, limit?)`, `getReviewEligibility(productId)`, `submitReview(productId, rating, comment?)`, `getAdminReviews()`, `setReviewVisibility(id, hidden)`, `removeReview(id)`.

### Backend (`ecommerce-backend-node-example`)

- `src/models/review.model.js`: Mongoose schema (see Data model).
- `src/controllers/review.controller.js`: `getReviews`, `getReviewEligibility`, `submitReview`, `getAdminReviews`, `setReviewVisibility`, `removeReview`, all wrapped in `asyncHandler`; aggregates via `Review.aggregate`; purchase check via `Order.exists({ user: req.user._id, 'items.productId': productId })`.
- `src/routes/review.routes.js` mounted in `src/routes/index.js` with `router.use('/', reviewRoutes)`; uses `checkAuth` / `isAdmin`. `GET /reviews` uses an optional-auth wrapper (best-effort token decode, never 401).
- Add OpenAPI entries in `src/docs/openapi.js`.

## UI/UX design notes

- **Product detail page**: `ReviewSection` renders under the description inside a `ScrollView`; because the existing layout is a fixed flex column, wrap the `productInfoTopContainer` content so reviews are reachable by scrolling, keeping the cart/quantity footer pinned.
- **Summary block**: large average value, stars, "N reviews", distribution bars. Empty state: "No reviews yet" (no summary bars).
- **Recent reviews**: newest first, max 20, each with "Verified Purchase" badge.
- **Form states**: guest/not signed in → "Sign in to review"; signed in but `canReview: false` → the server `reason` text (e.g. "Only customers who purchased this product can review it"); eligible without review → "Write a review"; has review → the form is prefilled and labelled "Edit your review"; if the own review is hidden show "Your review is hidden by a moderator" with edit still allowed.
- **Admin screen**: list with product title, reviewer, stars, comment, a hidden badge, a Show/Hide button and a Remove button with confirmation. Empty state "No reviews".
- Use `colors` from `constants` (`primary` for stars/bars) and existing `CustomAlert` for success/error.

## API schemas and contracts

All responses use the existing envelope `{ success, message?, data? }`. Auth header: `x-auth-token`. `Review` (public): `{ _id: string, productId: string, user: { _id: string, name: string }, rating: 1|2|3|4|5, comment: string, verifiedPurchase: boolean, createdAt: ISO-8601, updatedAt: ISO-8601 }`.

```http
GET /reviews?productId={id}&limit=20          Auth: optional
200 -> { "success": true, "data": {
  "summary": { "average": 4.3, "count": 12, "distribution": { "1": 0, "2": 1, "3": 1, "4": 4, "5": 6 } },
  "reviews": [ Review, ... ]          // hidden excluded, newest first
} }
400 -> { "success": false, "message": "productId is required" }

GET /review-eligibility?productId={id}        Auth: required
200 -> { "success": true, "data": { "canReview": true, "reason": null,
        "myReview": null | (Review & { "hidden": boolean }) } }
   // canReview=false -> reason "Only customers who purchased this product can review it"
401 -> { "success": false, "message": "No token provided" }

POST /review                                  Auth: required
body: { "productId": "string", "rating": 1-5 (integer), "comment": "string, optional, <=500 chars" }
201 -> created  { "success": true, "message": "Review submitted", "data": Review }
200 -> edited   { "success": true, "message": "Review updated",   "data": Review }
400 -> { "success": false, "message": "Rating must be an integer between 1 and 5" | "Comment must be 500 characters or fewer" | "Product not found" }
403 -> { "success": false, "message": "You can only review products you have purchased" }
401 -> unauthenticated

GET /admin/reviews                            Auth: ADMIN
200 -> { "success": true, "data": [ Review & { "hidden": boolean, "productTitle": string, "user": { "_id", "name", "email" } } ] }
403 -> { "success": false, "message": "Admin access required" }

GET /admin/review-visibility?id={reviewId}&hidden={true|false}   Auth: ADMIN
200 -> { "success": true, "message": "Review hidden" | "Review visible", "data": Review & { "hidden": boolean } }
400 -> hidden not "true"/"false";  404 -> { "success": false, "message": "Review not found" }

GET /admin/delete-review?id={reviewId}        Auth: ADMIN
200 -> { "success": true, "message": "Review removed" };  404 -> review not found
```

Client method contracts (`easybuy-api-client`): `getReviews(productId: string, limit?: number)`, `getReviewEligibility(productId: string)`, `submitReview(productId: string, rating: number, comment?: string)`, `getAdminReviews()`, `setReviewVisibility(id: string, hidden: boolean)`, `removeReview(id: string)` — each resolves to the parsed JSON body, as the other methods do.

## Integration patterns

- **Inbound**: shopper actions go screen → `api` → `POST /review`; the product page issues `GET /reviews` always and `GET /review-eligibility` only when a session exists. Admin actions use the three `/admin/*` routes. Reuse the 401 handling already in `api/index.js` (`onUnauthorized`).
- **Outbound**: none; no events, webhooks or third-party calls.
- **Idempotency / retry**: `POST /review` is an upsert keyed by (user, product), so retries are safe; visibility toggle sets an explicit value, so it is idempotent; remove returns 404 on repeat.
- **Delivery order across repos**: client package published first, then the app bumps `@agentic-sdlc-test/easybuy-api-client` to `0.2.0` in `package.json`; the mock server and backend ship the same routes.

## Data model changes

```mermaid
classDiagram
  class Review { <<new>> +_id +productId +user +rating +comment +verifiedPurchase +hidden +createdAt +updatedAt }
  class Order { <<existing>> +items.productId +user }
  class Product { <<existing>> +_id }
  class User { <<existing>> +_id +name }
  User "1" -- "0..*" Review : writes
  Product "1" -- "0..*" Review : has
  Order ..> Review : verifies purchase
```

### Schema changes

- **Mock server**: new in-memory `let reviews = []` (seeded as above); no change to `products` or `orders`.
- **Backend**: new collection `review` — `productId` ObjectId ref `product` (required), `user` ObjectId ref `user` (required), `rating` Number (required, min 1, max 5, integer), `comment` String (maxlength 500, default ""), `verifiedPurchase` Boolean (default true), `hidden` Boolean (default false), timestamps. Indexes: unique `{ user: 1, productId: 1 }` (enforces one review per product); `{ productId: 1, hidden: 1, createdAt: -1 }` for the list/aggregate.
- **Existing tables**: none changed.

### Backward-compatibility plan

Purely additive: no existing route, field or collection changes, so old app builds keep working. The new collection needs no backfill. Owned by Rollout step "Deploy".

## Security and compliance considerations

- **Auth**: `POST /review` and `GET /review-eligibility` need a valid token; `/admin/*` need ADMIN (`adminMiddleware` / `isAdmin`). `GET /reviews` is public. The reviewer's identity is always taken from the token, never from the body.
- **Purchase verification**: enforced only on the server; `verifiedPurchase` is never accepted from the client.
- **Input**: reject non-integer ratings and over-length comments; the app renders the comment as plain `Text` (no HTML/markdown), preventing script injection. Trim the comment.
- **Secrets**: none new.
- **PII**: public responses expose reviewer `name` only; `email` appears only in `/admin/reviews`.
- **Audit log entries**: log the admin actions hide/show/remove with `reviewId`, `adminId` (see Observability); no separate audit store exists.
- **Regulatory**: reviewer name is user-generated personal data; removal is permanent as the deletion path.

## Observability requirements

- **Structured logs** (backend `utils/logger.js`; `console.log` JSON-ish line in the mock server): `review.submitted { reviewId, productId, userId, rating, created: boolean }`, `review.rejected { productId, userId, reason: "not_purchaser"|"invalid_rating"|"invalid_comment" }`, `review.visibility_changed { reviewId, adminId, hidden }`, `review.removed { reviewId, adminId }`. Never log comment text.
- **Metrics**: no metrics stack exists in either repo — `_No target stated._`
- **Traces**: _Not applicable — no tracing in this stack._
- **Dashboards / alerts**: none; watch `review.rejected` rate in logs after release.

## Implementation plan

### Phase 1 — Shared contract (`Agentic-SDLC-test/easybuy-api-client`)

1. `src/domain/index.ts`: add the six `paths`, `REVIEW_COMMENT_MAX_LENGTH`, `validateReview`. Verify `npm test`.
2. `src/index.ts`: add the six client methods using `request` and `queryValue`. Add cases to `test/client.test.js` asserting method, path, query and body for each. Bump `package.json` version to `0.2.0`.

### Phase 2 — Mock server (`mock-server/server.js`)

1. Add `reviews` seed, `hasPurchased`, `computeSummary`, `publicReview`, `optionalUser`.
2. Implement `GET /reviews`, `GET /review-eligibility`, `POST /review`, `GET /admin/reviews`, `GET /admin/review-visibility`, `GET /admin/delete-review` per the contract (insert beside the order routes). Document the routes and seeded reviews in `mock-server/README.md`. Verify with `npm start` and curl for: non-purchaser 403, duplicate upsert returns 200 with one record, hidden review removed from `summary.count`.

### Phase 3 — App API layer

1. `package.json`: set `@agentic-sdlc-test/easybuy-api-client` to `0.2.0`; `npm install`.
2. `api/index.js`: add the six re-exports.

### Phase 4 — UI

1. Create `components/RatingSummary`, `ReviewListItem`, `ReviewForm`, `ReviewSection` (each folder with the component file and `index.js`).
2. `screens/user/ProductDetailScreen.js`: render `<ReviewSection productId={product._id} />`; make the body scrollable without breaking the existing `testID`s.
3. `screens/admin/ViewReviewsScreen.js`; register route `"viewreviews"` in `routes/Routes.js`; add the Dashboard entry in `screens/admin/DashboardScreen.js`.

### Phase 5 — Tests and hardening

1. Add the tests in Test strategy; run `npm run lint` and `npm test -- --ci`.
2. Backend (`ecommerce-backend-node-example`): `review.model.js`, `review.controller.js`, `review.routes.js`, mount in `routes/index.js`, OpenAPI entries; verify against the same curl script as the mock server.

## Test strategy

### Test layers

- **Unit (app, Jest + jest-expo)**: `__tests__/RatingSummary.test.js` (bars, empty state, one-decimal average), `__tests__/ReviewListItem.test.js` (badge when `verifiedPurchase`), `__tests__/ReviewForm.test.js` (rating required, 500-char limit, prefilled edit), `__tests__/ReviewSection.test.js` with `jest.mock("../api")` covering guest, non-purchaser reason, eligible, edit and failed submit.
- **Client package**: `test/client.test.js` and `test/domain.test.js` cases for new methods and `validateReview`.
- **Integration (mock server)**: a documented curl script in `mock-server/README.md` (no Jest for the mock server per project convention) covering every rule below.
- **Smoke / E2E**: run mock server + `npm run web`; sign in as `user@easybuy.com`, review a purchased product, edit it, view as `jane@easybuy.com` (non-purchaser sees reason), hide it as admin.

### Acceptance Criteria coverage

| AC# | Description | Covered by | Notes |
| --- | --- | --- | --- |
| 1 | Only verified purchasers may submit | curl: POST /review as non-purchaser → 403; `ReviewSection` non-purchaser test | |
| 2 | One review per customer per product, editable | curl: second POST returns 200, `GET /reviews` count unchanged; `ReviewForm` prefilled test | backend unique index test by manual check |
| 3 | Average, count, distribution, recent reviews | `RatingSummary` test; curl `GET /reviews` summary values | |
| 4 | "Verified Purchase" indicator | `ReviewListItem` test | |
| 5 | Admin hide / remove / toggle | curl: visibility toggle excludes review from summary; delete-review 200 then 404; admin screen smoke | non-admin 403 checked |

### Performance targets and quality bars

- **Latency / throughput / availability**: _No target stated._
- **Data validation rules**: rating integer 1–5; comment ≤ 500 chars; `productId` must exist; one review per (user, product); hidden reviews excluded from list and summary.
- **Resource limits**: `limit` capped at 50 server-side (default 20).

### Flake risks and fixtures

- Mock-server state is in memory; restart before running the curl script. Mock `api` module in component tests; date rendering uses a fixed ISO input.

## Rollout and rollback considerations

- **Feature flag**: none; the section appears when `GET /reviews` succeeds, and hides itself on a failed response so an older backend without the routes degrades to the current page.
- **Backfill / migration ordering**: publish the client package → deploy backend (creates the collection and indexes on start) → release the app with the bumped dependency. Moderation model: reactive (assumption; switch to pre-approval later by defaulting `hidden: true`).
- **Rollback plan**: revert the app release (the new routes are inert), then the backend; the `review` collection can stay or be dropped. Client `0.2.0` is additive.
- **Monitoring during rollout**: `review.rejected` and 5xx on `/reviews`, `/review`.

## Validation summary

- **Jira Epic**: `Agentic-SDLC-test/ecommerce-react-native-example#1`
- **Acceptance Criteria coverage**:
  - AC-1 → `hasPurchased` + `POST /review` 403 (Mock server, Phase 2; backend `Order.exists`).
  - AC-2 → upsert by (user, product), unique index, `ReviewForm` edit mode.
  - AC-3 → `GET /reviews` summary, `RatingSummary`, `ReviewListItem` (Phase 4).
  - AC-4 → `verifiedPurchase` field and badge in `ReviewListItem`.
  - AC-5 → `/admin/review-visibility`, `/admin/delete-review`, `ViewReviewsScreen`.
- **Open questions**: _None._ Business-spec questions are resolved by stated assumptions: reactive moderation, comment optional, newest-first only, removed review can be resubmitted, no customer notification, dedicated admin screen.
- **Known risks accepted**: a placed order counts as purchase (no delivery state is used); cross-repo release ordering; mock/backend divergence mitigated by the shared curl script.
