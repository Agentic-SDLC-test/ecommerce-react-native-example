# Business Spec: Verified Purchaser Ratings and Reviews (Agentic-SDLC-test/ecommerce-react-native-example#1)

> Jira Epic: [Agentic-SDLC-test/ecommerce-react-native-example#1](https://github.com/Agentic-SDLC-test/ecommerce-react-native-example/issues/1)
> Reporter: sushaanpatel-ibm · Story points: not set
> Labels: epic

## Product summary

EasyBuy shoppers who have bought a product can leave a star rating and a short written review for it. The product detail page shows the average rating, the total number of reviews, how ratings are distributed across stars, and the most recent reviews. Each review carries a "Verified Purchase" badge. Administrators can hide or remove reviews and switch a review's visibility on and off. The goal is more buyer confidence and better conversion, with authentic reviews only.

## Business problem

Epic Agentic-SDLC-test/ecommerce-react-native-example#1 asks for customer reviews because they increase buyer confidence and improve conversion. Today the product detail page has no ratings or reviews, and the product does not yet store or show any customer feedback. Opening reviews to everyone would invite spam and fraudulent ratings, so submission is limited to verified purchasers. Moderation needs to be lightweight.

## Goals and non-goals

- **Goal:** Let only verified purchasers rate and review products they bought.
- **Goal:** Show social proof (average, count, distribution, recent reviews) on the product detail page.
- **Goal:** Give administrators simple tools to hide, remove, and re-show reviews.
- **Goal:** Allow each customer one review per product, which they can edit.
- **Non-goal:** Photo and video reviews.
- **Non-goal:** Review helpfulness voting.
- **Non-goal:** Replies to reviews.

## Personas and users

- **Verified purchaser (shopper):** Has an order containing the product. Can submit and edit one review per product.
- **Browsing shopper / prospective buyer:** Reads ratings and reviews on the product page to decide whether to buy.
- **Administrator:** Moderates reviews by hiding, removing, or re-showing them.
- **Non-purchaser (signed-in or guest):** Can read reviews but cannot submit one.

## Business requirements

- **BR-1:** Only customers who have purchased a given product can submit a review for it.
- **BR-2:** A customer can have at most one review per product and can edit it after submitting.
- **BR-3:** A review has a star rating and a short written comment. The comment is optional (see assumptions).
- **BR-4:** The product detail page shows the average rating, total review count, rating distribution by star, and recent reviews.
- **BR-5:** Every review shows a "Verified Purchase" indicator.
- **BR-6:** Administrators can hide a review, remove it, and toggle its visibility. Hidden or removed reviews no longer appear to shoppers or count toward the aggregates.
- **BR-7:** Shoppers who have not purchased the product see a clear explanation of why they cannot review it.
- **BR-8:** Mock server and client behaviour must stay in step so the feature works in local development.

## Acceptance criteria

1. Only verified purchasers may submit a review for a given product.
2. Each customer may submit one review per product, with the ability to edit it.
3. The product detail page displays the average rating, total review count, rating distribution, and recent reviews.
4. Reviews display a "Verified Purchase" indicator.
5. Administrators can hide or remove reviews and toggle review visibility.

## Assumptions and constraints

- **Moderation model (assumed, recommended):** Reviews publish immediately and are moderated reactively by administrators. This keeps the flow lightweight; pre-approval would add an admin queue and delay.
- **Written review (assumed, recommended):** A star rating is required; the written comment is optional but length-limited. This maximizes participation.
- **Sorting and filtering (assumed, recommended):** The first release shows reviews newest first. Sorting by rating and filtering by star are deferred.
- **Verified purchase definition (assumed):** A customer is verified if they have a placed order containing the product. The product has no delivery or returns lifecycle today, so a placed order is the only available signal.
- **Edits keep the badge and are in place:** Editing replaces the customer's existing review rather than creating a second one.
- **Removal is distinct from hiding:** Hiding is reversible; removal is treated as permanent.
- **Constraint:** The product currently has no review capability. The mock server and the API client package it depends on have no review support, and wishlist-style gaps already show the mock server can lag the client.
- **Constraint:** The mock server keeps data in memory only and is for local development.
- **Constraint:** Out of scope: photo/video reviews, helpfulness voting, replies.

## Dependencies

- The shared API client package must add review capabilities, or the app must be given a documented way to use them, before the screens can call them.
- The backend service that the mock server mirrors must support the same review behaviour for production.
- Order history must reliably identify which products a customer has bought.
- The existing sign-in and administrator access controls are reused to tell customers from administrators.
- Product owner confirmation of the open questions below.

## Risks

- **Fake or spam reviews:** Mitigated by verified-purchaser-only submission and administrator hide/remove.
- **Purchase check is weak:** With no delivery or return states, a purchaser may review something never received. Mitigation: accept for the first release and revisit when order status exists.
- **Offensive content published immediately:** Mitigated by fast admin hiding; pre-approval is the fallback if abuse appears.
- **Cross-repo delivery:** The client package and the backend must ship in step with the app, otherwise the feature cannot go live. Mitigation: agree the contract early.
- **Aggregate accuracy:** Hidden or removed reviews must be excluded from averages and distribution, or the ratings will be misleading.
- **Mock and production divergence:** The mock server may behave differently from production. Mitigation: keep contract tests aligned.

## Open questions

- Should reviews require approval before publication, or rely on reactive moderation? Draft assumes reactive moderation.
- Is a written review required, or are rating-only submissions permitted? Draft assumes rating required and text optional.
- Should sorting and filtering be supported? Draft assumes newest-first only.
- Should a removed review allow the customer to submit a new one? Draft assumes they can.
- Should customers be notified when their review is hidden or removed? Draft assumes no.
- Where do administrators moderate: on the product page or in a dedicated admin screen? Draft assumes an admin screen.

## Initial implementation plan

- Confirm the open questions and the verified-purchase definition with the PO.
- Agree the review contract across the app, the API client package, and the backend.
- Add review storage and rules to the mock server: purchase check, one review per product, edit, hide/remove, and aggregate results.
- Extend the client package and the app's API layer with review capabilities.
- Build the product detail page review section: summary, distribution, recent reviews, badge, and a submit/edit form shown only to eligible shoppers.
- Build the administrator moderation screen with hide, remove, and visibility toggle.
- Add automated tests for eligibility, one-per-product, edit, moderation, and aggregates, then verify end to end against the mock server.

## Validation summary

All twelve required sections are present with concrete content. Every Epic acceptance criterion is kept with its original scope, including "only" for verified purchasers and "one review per product". Three Epic open questions are recorded with recommended assumptions rather than left blank, and remain open for PO confirmation. No blocking gaps.