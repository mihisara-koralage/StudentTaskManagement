
// ========================================
// FOLIO LIBRARY MANAGEMENT SYSTEM
// Version 2.1 - Book Reservation Feature
// ========================================

const STORAGE_KEY = "folio-library-v2";

const $ = (id) => document.getElementById(id);

// Load saved data
function loadData() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
        return {};
    }
}

const savedData = loadData();

let books = Array.isArray(savedData.books)
    ? savedData.books
    : [];

let reservations = Array.isArray(savedData.reservations)
    ? savedData.reservations
    : [];

let nextBookId = savedData.nextBookId || 1;
let nextReservationId = savedData.nextReservationId || 1;

let currentFilter = "All";
let toastTimer;

// ========================================
// SAVE DATA
// ========================================

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
            books,
            reservations,
            nextBookId,
            nextReservationId
        })
    );
}

// ========================================
// HELPER FUNCTIONS
// ========================================

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );
}

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getDueDate() {
    const date = new Date();

    // Standard borrowing period: 14 days
    date.setDate(date.getDate() + 14);
    date.setHours(23, 59, 59, 999);

    return date.toISOString();
}

function isOverdue(book) {
    return (
        book.status === "Borrowed" &&
        book.dueDate &&
        new Date(book.dueDate).getTime() < Date.now()
    );
}

function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ========================================
// ADD A NEW BOOK
// ========================================

$("add-book-form").addEventListener("submit", function (event) {
    event.preventDefault();

    const title = $("title").value.trim();
    const author = $("author").value.trim();

    if (!title || !author) {
        showToast("Please enter all book details.");
        return;
    }

    const newBook = {
        id: nextBookId++,
        title: title,
        author: author,
        status: "Available",
        borrower: null,
        borrowedDate: null,
        dueDate: null,
        createdAt: new Date().toISOString()
    };

    books.push(newBook);

    this.reset();

    refreshSystem();

    showToast("Book added successfully!");
});

// ========================================
// LEND A BOOK
// ========================================

$("lend-form").addEventListener("submit", function (event) {
    event.preventDefault();

    const member = $("borrower-name").value;
    const bookId = Number($("select-book").value);

    const book = books.find((item) => item.id === bookId);

    if (!member || !book) {
        showToast("Please select a member and a book.");
        return;
    }

    if (book.status === "Borrowed") {
        showToast("This book is already borrowed.");
        return;
    }

    // Check whether the book is reserved
    const readyReservation = reservations.find(
        (item) =>
            item.bookId === bookId &&
            item.status === "Ready"
    );

    if (
        readyReservation &&
        readyReservation.member !== member
    ) {
        showToast(
            "This book is reserved for " +
            readyReservation.member
        );
        return;
    }

    book.status = "Borrowed";
    book.borrower = member;
    book.borrowedDate = new Date().toISOString();
    book.dueDate = getDueDate();

    // Remove completed reservation
    if (readyReservation) {
        reservations = reservations.filter(
            (item) => item.id !== readyReservation.id
        );
    }

    this.reset();

    refreshSystem();

    showToast("Book successfully lent to " + member + "!");
});

// ========================================
// RETURN A BOOK
// ========================================

function returnBook(bookId) {
    const book = books.find((item) => item.id === bookId);

    if (!book || book.status !== "Borrowed") {
        return;
    }

    book.borrower = null;
    book.borrowedDate = null;
    book.dueDate = null;

    // Give priority to the first reservation
    const nextReservation = reservations.find(
        (item) => item.bookId === bookId
    );

    if (nextReservation) {
        book.status = "Reserved";
        nextReservation.status = "Ready";

        showToast(
            "Book returned. Reserved for " +
            nextReservation.member + "."
        );
    } else {
        book.status = "Available";

        showToast("Book returned successfully!");
    }

    refreshSystem();
}

// ========================================
// DELETE A BOOK
// ========================================

function deleteBook(bookId) {
    const book = books.find((item) => item.id === bookId);

    if (!book) return;

    if (book.status === "Borrowed") {
        showToast("Return this book before deleting it.");
        return;
    }

    const hasReservation = reservations.some(
        (item) => item.bookId === bookId
    );

    if (hasReservation) {
        showToast("Cancel reservations before deleting this book.");
        return;
    }

    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    books = books.filter((item) => item.id !== bookId);

    refreshSystem();

    showToast("Book deleted successfully.");
}

// ========================================
// NEW FEATURE: BOOK RESERVATION
// ========================================

$("reservation-form").addEventListener(
    "submit",
    function (event) {
        event.preventDefault();

        const member = $("reserve-member").value;
        const bookId = Number($("reserve-book-select").value);

        const book = books.find(
            (item) => item.id === bookId
        );

        if (!member || !book) {
            showToast("Please select a member and a book.");
            return;
        }

        if (book.status !== "Borrowed") {
            showToast("Only borrowed books can be reserved.");
            return;
        }

        // Current borrower cannot reserve the same book
        if (book.borrower === member) {
            showToast("This member already borrowed this book.");
            return;
        }

        // Prevent duplicate reservations
        const duplicate = reservations.some(
            (item) =>
                item.bookId === bookId &&
                item.member === member
        );

        if (duplicate) {
            showToast("This member already reserved this book.");
            return;
        }

        // Create a new reservation
        const reservation = {
            id: nextReservationId++,
            bookId: bookId,
            member: member,
            reservedDate: new Date().toISOString(),
            status: "Pending"
        };

        reservations.push(reservation);

        this.reset();

        refreshSystem();

        showToast("Book reserved successfully!");
    }
);

// ========================================
// CANCEL RESERVATION
// ========================================

function cancelReservation(reservationId) {
    const reservation = reservations.find(
        (item) => item.id === reservationId
    );

    if (!reservation) return;

    if (!confirm("Do you want to cancel this reservation?")) {
        return;
    }

    reservations = reservations.filter(
        (item) => item.id !== reservationId
    );

    const book = books.find(
        (item) => item.id === reservation.bookId
    );

    // Transfer priority to the next member
    if (book && book.status === "Reserved") {
        const nextReservation = reservations.find(
            (item) => item.bookId === book.id
        );

        if (nextReservation) {
            nextReservation.status = "Ready";
        } else {
            book.status = "Available";
        }
    }

    refreshSystem();

    showToast("Reservation cancelled.");
}

// ========================================
// RENDER RESERVATION TABLE
// ========================================

function renderReservations() {
    const list = $("reservation-list");

    list.innerHTML = "";

    reservations.forEach((reservation) => {
        const book = books.find(
            (item) => item.id === reservation.bookId
        );

        if (!book) return;

        const statusClass =
            reservation.status === "Ready"
                ? "status-ready"
                : "status-pending";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <strong>${escapeHTML(book.title)}</strong>
            </td>

            <td>${escapeHTML(reservation.member)}</td>

            <td>${formatDate(reservation.reservedDate)}</td>

            <td>
                <span class="status ${statusClass}">
                    ${escapeHTML(reservation.status)}
                </span>
            </td>

            <td>
                <button
                    class="btn btn-danger btn-small"
                    onclick="cancelReservation(${Number(reservation.id)})">
                    Cancel
                </button>
            </td>
        `;

        list.appendChild(row);
    });

    $("reservation-empty").hidden =
        reservations.length !== 0;
}

// ========================================
// UPDATE DASHBOARD STATISTICS
// ========================================

function updateStatistics() {
    $("stat-total").textContent = books.length;

    $("stat-available").textContent = books.filter(
        (book) => book.status === "Available"
    ).length;

    $("stat-borrowed").textContent = books.filter(
        (book) => book.status === "Borrowed"
    ).length;

    $("stat-overdue").textContent = books.filter(
        isOverdue
    ).length;

    $("stat-reserved").textContent = reservations.length;
}

// ========================================
// UPDATE BOOK DROPDOWNS
// ========================================

function updateDropdowns() {
    const lendSelect = $("select-book");
    const reserveSelect = $("reserve-book-select");

    const member = $("borrower-name").value;

    lendSelect.innerHTML =
        '<option value="">Select a book</option>';

    reserveSelect.innerHTML =
        '<option value="">Select a book</option>';

    books.forEach((book) => {
        const readyReservation = reservations.find(
            (item) =>
                item.bookId === book.id &&
                item.status === "Ready"
        );

        // Available books and books reserved for this member
        if (
            book.status === "Available" ||
            (
                book.status === "Reserved" &&
                readyReservation &&
                readyReservation.member === member
            )
        ) {
            const option = document.createElement("option");

            option.value = book.id;
            option.textContent =
                book.title + " — " + book.author;

            lendSelect.appendChild(option);
        }

        // Borrowed books are eligible for reservation
        if (book.status === "Borrowed") {
            const option = document.createElement("option");

            option.value = book.id;
            option.textContent =
                book.title + " — Borrowed by " + book.borrower;

            reserveSelect.appendChild(option);
        }
    });
}

$("borrower-name").addEventListener(
    "change",
    updateDropdowns
);

// ========================================
// RENDER BOOK CATALOG
// ========================================

function renderBooks() {
    const list = $("book-list");

    const search = $("catalog-search")
        .value.trim().toLowerCase();

    const sort = $("sort-books").value;

    let filteredBooks = books.filter((book) => {
        const matchesSearch =
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search);

        const matchesFilter =
            currentFilter === "All" ||
            book.status === currentFilter;

        return matchesSearch && matchesFilter;
    });

    // Sort books
    if (sort === "title") {
        filteredBooks.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    } else {
        filteredBooks.sort((a, b) => b.id - a.id);
    }

    list.innerHTML = "";

    filteredBooks.forEach((book) => {
        let statusText = book.status;

        let statusClass =
            "status-" + book.status.toLowerCase();

        let borrowerInfo = "";

        let action = "";

        if (isOverdue(book)) {
            statusText = "Overdue";
            statusClass = "status-overdue";
        }

        if (book.status === "Borrowed") {
            borrowerInfo = book.borrower;

            action = `
                <button
                    class="btn btn-success btn-small"
                    onclick="returnBook(${Number(book.id)})">
                    Return
                </button>
            `;
        } else if (book.status === "Reserved") {
            const reservation = reservations.find(
                (item) =>
                    item.bookId === book.id &&
                    item.status === "Ready"
            );

            borrowerInfo = reservation
                ? "Reserved for " + reservation.member
                : "";

            action = `
                <a href="#lend-book"
                   class="btn btn-primary btn-small">
                    Lend
                </a>
            `;
        } else {
            action = `
                <button
                    class="btn btn-danger btn-small"
                    onclick="deleteBook(${Number(book.id)})">
                    Delete
                </button>
            `;
        }

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                #${String(book.id).padStart(3, "0")}
            </td>

            <td>
                <strong>${escapeHTML(book.title)}</strong>
            </td>

            <td>${escapeHTML(book.author)}</td>

            <td>
                <span class="status ${statusClass}">
                    ${escapeHTML(statusText)}
                </span>

                <small>${escapeHTML(borrowerInfo)}</small>
            </td>

            <td>${formatDate(book.dueDate)}</td>

            <td>${action}</td>
        `;

        list.appendChild(row);
    });

    $("catalog-count").textContent =
        filteredBooks.length + " books";

    $("catalog-empty").hidden =
        filteredBooks.length !== 0;
}

// ========================================
// SEARCH, FILTER AND SORT
// ========================================

$("catalog-search").addEventListener(
    "input",
    renderBooks
);

$("sort-books").addEventListener(
    "change",
    renderBooks
);

document.querySelectorAll(".filter-btn").forEach(
    (button) => {
        button.addEventListener("click", function () {
            document.querySelectorAll(".filter-btn").forEach(
                (item) => item.classList.remove("active")
            );

            this.classList.add("active");

            currentFilter = this.dataset.filter;

            renderBooks();
        });
    }
);

// ========================================
// SIDEBAR NAVIGATION
// ========================================

function toggleSidebar() {
    $("sidebar").classList.toggle("open");
}

document.querySelectorAll(".nav-link").forEach(
    (link) => {
        link.addEventListener("click", function () {
            document.querySelectorAll(".nav-link").forEach(
                (item) => item.classList.remove("active")
            );

            this.classList.add("active");

            if (window.innerWidth <= 1000) {
                $("sidebar").classList.remove("open");
            }
        });
    }
);

// ========================================
// DARK MODE
// ========================================

function toggleTheme() {
    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("folio-theme", theme);
}

if (localStorage.getItem("folio-theme") === "dark") {
    document.body.classList.add("dark");
}

// ========================================
// REFRESH ENTIRE SYSTEM
// ========================================

function refreshSystem() {
    saveData();
    updateStatistics();
    updateDropdowns();
    renderBooks();
    renderReservations();
}

// Initialize system
refreshSystem();

// Refresh overdue statistics every minute
setInterval(() => {
    updateStatistics();
    renderBooks();
}, 60000);
