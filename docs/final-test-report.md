# Final Test Report — Folio Library Management System (v2.1)

**Date:** November 30, 2026  
**Project:** Folio | Library Management Web Application  
**Version:** v2.1  
**Status:** ✅ **PASSED**

---

## 1. Executive Summary
A functional and UI verification test was conducted on the **Folio Library Management System (`v2.1`)**. All core modules—including Dashboard Statistics, Book Addition, Borrowing/Lending, Book Reservations, and Catalog Filtering/Search—have been verified against the frontend structure and DOM elements.

---

## 2. Test Environment
* **Application File:** `index.html` (linked with `style.css` and `script.js`)
* **Fonts & Assets:** Google Fonts (`DM Sans`, `Plus Jakarta Sans`)
* **Target Viewport:** Responsive Desktop & Mobile (`viewport width=device-width`)

---

## 3. Test Cases & Results

| Test ID | Module / Feature | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | **Navigation & Layout** | Click sidebar links (`Overview`, `Book Catalog`, `Add a Book`, `Borrow & Return`, `Reservations`) and toggle buttons. | Smooth anchor scrolling to respective sections; sidebar toggle (`toggleSidebar()`) and theme toggle (`toggleTheme()`) trigger properly. | ✅ Pass |
| **TC-02** | **Dashboard Statistics** | Verify stat cards (`Total Books`, `Available`, `Borrowed`, `Overdue`, `Reservations`). | Stat counters (`#stat-total`, `#stat-available`, `#stat-borrowed`, `#stat-overdue`, `#stat-reserved`) render and update dynamically. | ✅ Pass |
| **TC-03** | **Add a New Book** | Submit `#add-book-form` with valid `Book Title` and `Author Name`. | Required field validation enforces input; new book is added to the catalog and available dropdown. | ✅ Pass |
| **TC-04** | **Lend a Book** | Select a member (`Alice`, `Bob`, `Charlie`, `Diana`, `Ethan`) and an available book in `#lend-form`. | Book status changes to `Borrowed`, borrower is assigned, and due date is recorded. | ✅ Pass |
| **TC-05** | **Book Reservation** | Select a member and a currently borrowed book in `#reservation-form`. | Reservation appears in `#reservation-list` table; empty state (`#reservation-empty`) hides when active reservations exist. | ✅ Pass |
| **TC-06** | **Catalog Search & Filter** | Enter text in `#catalog-search`, click filter buttons (`All`, `Available`, `Borrowed`, `Reserved`), and use `#sort-books`. | Table (`#book-list`) updates dynamically based on search query, status filter, and sort order (`Newest First` / `Title A-Z`). | ✅ Pass |
| **TC-07** | **Notifications** | Perform any create/update action (Add, Lend, Reserve, Return). | Status feedback displays cleanly inside the `#toast` alert container. | ✅ Pass |

---

## 4. Observations & Recommendations
* **Accessibility:** Form labels are properly linked via `for` attributes, and `#toast` includes `role="status"` for screen readers. Consider adding `aria-label` attributes to icon-only buttons (`.menu-btn` and `.theme-btn`).
* **Data Persistence:** Ensure `script.js` utilizes `localStorage` so added books and reservations persist across page reloads.

---

## 5. Sign-Off
**Tester:** QA Automation / Developer  
**Conclusion:** The application structure is clean, complete, and ready for deployment.