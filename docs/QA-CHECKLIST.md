# QA Checklist — BudgetWise

Use this checklist before the final demo. Tick each item and note the device or browser used.

## 1. Authentication

- [ ] A new user can register.
- [ ] The verification email is generated (check `storage/logs/laravel.log` locally).
- [ ] An unverified user is redirected to the verification notice.
- [ ] A verified user can log in and reach the dashboard.
- [ ] A user can log out.
- [ ] Password reset works.
- [ ] Password confirmation works for protected actions.
- [ ] Two-factor authentication setup and challenge work.
- [ ] Passkey registration and login work (if the browser supports passkeys).
- [ ] Guests are redirected to login when visiting `/dashboard`, `/transactions`, `/budgets`, `/savings-goals`, and `/economic-insights`.

## 2. Transactions CRUD

- [ ] Add an income transaction.
- [ ] Add an expense transaction.
- [ ] A category whose type does not match the transaction is rejected.
- [ ] Amount must be greater than zero.
- [ ] Edit a transaction and confirm the list updates.
- [ ] Delete a transaction and confirm the confirmation dialog works.
- [ ] Pagination works and keeps the correct page.
- [ ] Transactions are visible only to their owner.

## 3. Budgets and savings goals

- [ ] Create a monthly budget.
- [ ] The spent amount reflects matching expenses.
- [ ] The remaining amount and progress bar update.
- [ ] Edit a budget.
- [ ] Delete a budget.
- [ ] Create a savings goal.
- [ ] Add a contribution and confirm the current amount and progress update.
- [ ] Edit and delete a savings goal.
- [ ] Goals and budgets are scoped to the authenticated user.

## 4. Economic Insights / public API

- [ ] The latest inflation card shows the newest year and rate.
- [ ] Section 1 explains the latest rate.
- [ ] Section 2 shows exactly ten years per page.
- [ ] Previous/next pagination works and keeps the page scrolled in place.
- [ ] Page 1 shows the newest ten years, oldest to newest.
- [ ] The page indicator shows the correct page and total.
- [ ] Section 3 calculates the inflated amount correctly for a sample value.
- [ ] The World Bank source is credited.
- [ ] With the API unavailable and no cache, a clear empty state appears instead of an error.
- [ ] With fallback data available, the page still renders the last known series.

## 5. API-linked notes CRUD

- [ ] The year dropdown lists only years returned by the API.
- [ ] A user can add a note to a year.
- [ ] The note displays the year, the API-rate snapshot, and the note text.
- [ ] The note appears immediately after saving.
- [ ] The note's year and text can be edited.
- [ ] Changing the year updates the rate snapshot.
- [ ] A second note for the same year is rejected with a validation message.
- [ ] A note for a year outside the dataset is rejected.
- [ ] Empty notes and notes over 1000 characters are rejected.
- [ ] Delete opens a confirmation dialog and removes the note.
- [ ] Notes are private: another user cannot see, edit, or delete them.
- [ ] `php artisan test` passes.

## 6. Responsive design

Test at these widths (browser device toolbar):

- [ ] 375 px — mobile
- [ ] 768 px — tablet
- [ ] 1024 px — small laptop
- [ ] 1440 px — desktop

Check:

- [ ] No horizontal scrolling.
- [ ] Sidebar collapses and opens correctly.
- [ ] Forms stack on mobile and use two columns where appropriate.
- [ ] Tables scroll horizontally instead of overflowing.
- [ ] Buttons remain tappable (no tiny targets).
- [ ] Dialogs fit within the viewport.
- [ ] Charts and note cards are readable.

## 7. Accessibility and UX

- [ ] Form labels are associated with their inputs.
- [ ] Icon-only buttons have `aria-label` text.
- [ ] Validation messages are visible and describe the fix.
- [ ] Loading buttons are disabled and show a spinner.
- [ ] Success and error toasts are announced.
- [ ] Dark mode has sufficient contrast.
- [ ] Keyboard-only navigation works through forms and dialogs.
- [ ] `prefers-reduced-motion` does not break the layout.

## 8. Performance and stability

- [ ] The insights page loads from cache after the first visit.
- [ ] `php artisan insights:benchmark` completes and reports both timings.
- [ ] `npm run types:check` passes.
- [ ] `npm run check` passes.
- [ ] `php vendor/bin/pint --test` passes.
- [ ] `php artisan test` passes.
- [ ] The production build succeeds with `npm run build`.

## 9. Demo data

- [ ] A demo account has several transactions.
- [ ] At least one budget and one savings goal exist.
- [ ] At least one inflation note exists for the demo.
- [ ] The dashboard shows a non-zero summary.
- [ ] The browser is zoomed to 100% and notifications are silenced.

## Sign-off

| Check                | Name | Date |
| -------------------- | ---- | ---- |
| Functional QA        |      |      |
| Responsive QA        |      |      |
| Documentation review |      |      |
| Final demo rehearsal |      |      |
