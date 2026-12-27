const API_URL = "/api/applications";
let allApplications = [];
let currentPage = 1;
const applicationsPerPage = 5;
// ==========================================
// 1. LOAD APPLICATIONS
// ==========================================

async function loadApplications() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load applications");
        }

        allApplications = await response.json();
        filterAndSearchApplications();

    } catch (error) {
    console.error("Error loading applications:", error);

    const table = document.getElementById("applicationTable");

    table.innerHTML = `
        <tr>
            <td colspan="7">
                Unable to load applications. Please check your connection and try again.
            </td>
        </tr>
    `;
}
}

// ==========================================
// 2. SEARCH AND FILTER
// ==========================================

function filterAndSearchApplications() {

    const searchInput = document.getElementById("searchInput");
    const filterStatus = document.getElementById("filterStatus");
    const sortApplications = document.getElementById("sortApplications");

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedStatus = filterStatus.value;
    const selectedSort = sortApplications.value;

    let filteredApplications = allApplications.filter(application => {

        const company = application.company_name.toLowerCase();
        const role = application.role.toLowerCase();

        const matchesSearch =
            company.includes(searchText) ||
            role.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            application.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // Sorting
    if (selectedSort === "newest") {
        filteredApplications.sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );
    }

    else if (selectedSort === "oldest") {
        filteredApplications.sort((a, b) =>
            new Date(a.created_at) - new Date(b.created_at)
        );
    }

    else if (selectedSort === "company-asc") {
        filteredApplications.sort((a, b) =>
            a.company_name.localeCompare(b.company_name)
        );
    }

    else if (selectedSort === "company-desc") {
        filteredApplications.sort((a, b) =>
            b.company_name.localeCompare(a.company_name)
        );
    }

    displayApplications(filteredApplications);

    updateStatistics(allApplications);
}

// ==========================================
// 3. DISPLAY APPLICATIONS
// ==========================================

function displayApplications(applications) {
    const table = document.getElementById("applicationTable");

    table.innerHTML = "";
    // Pagination calculation
const totalPages = Math.ceil(
    applications.length / applicationsPerPage
);

currentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
);

document.getElementById("pageInfo").textContent =
    `Page ${currentPage} of ${Math.max(totalPages, 1)}`;

document.getElementById("previousPage").disabled =
    currentPage === 1;

document.getElementById("nextPage").disabled =
    currentPage >= totalPages;
const startIndex = (currentPage - 1) * applicationsPerPage;

const endIndex = startIndex + applicationsPerPage;

const paginatedApplications = applications.slice(
    startIndex,
    endIndex
);
    if (applications.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7">No applications found.</td>
            </tr>
        `;
        return;
    }

  paginatedApplications.forEach(application => {
        const row = document.createElement("tr");

        // Company
        const company = document.createElement("td");
        company.textContent = application.company_name;

        // Role
        const role = document.createElement("td");
        role.textContent = application.role;

        // Location
        const location = document.createElement("td");
        location.textContent = application.location || "-";

        // Applied date
        const appliedDate = document.createElement("td");
        appliedDate.textContent = application.applied_date || "-";

        // Interview date
        const interviewDate = document.createElement("td");
        interviewDate.textContent = application.interview_date || "-";

        // Status badge and dropdown
        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");
        statusBadge.textContent = application.status;

        statusBadge.className =
            "status-badge " +
            application.status.toLowerCase().replaceAll(" ", "-");

        statusCell.appendChild(statusBadge);

        const statusSelect = document.createElement("select");
        statusSelect.className = "status-select";

        ["Applied", "Interview Scheduled", "Offer", "Rejected"]
            .forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                option.selected = status === application.status;
                statusSelect.appendChild(option);
            });

        statusCell.appendChild(statusSelect);

        // Action column
        const action = document.createElement("td");
        action.className = "action-buttons";

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "update-button";

        editButton.addEventListener("click", () => {
            openEditForm(application);
        });

        // Update status button
        const updateButton = document.createElement("button");
        updateButton.textContent = "Update";
        updateButton.className = "update-button";

        updateButton.addEventListener("click", async () => {
            try {
                const response = await fetch(`${API_URL}/${application.id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: statusSelect.value
                    })
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Update failed");
                }

                alert("Status updated successfully!");
                await loadApplications();

            } catch (error) {
                alert(error.message);
            }
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", async () => {
            if (!confirm(`Delete ${application.company_name}?`)) {
                return;
            }

            try {
                const response = await fetch(`${API_URL}/${application.id}`, {
                    method: "DELETE"
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Delete failed");
                }

                alert("Application deleted successfully!");
                await loadApplications();

            } catch (error) {
                alert(error.message);
            }
        });

        // Notes button
        const notesButton = document.createElement("button");
        notesButton.textContent = "Notes";
        notesButton.className = "update-button";

        notesButton.addEventListener("click", () => {
            const notesModal = document.getElementById("notesModal");
            const notesContent = document.getElementById("notesContent");

            notesContent.textContent =
                application.notes || "No notes added.";

            notesModal.style.display = "flex";
        });

        action.append(
            editButton,
            updateButton,
            deleteButton,
            notesButton
        );

        row.append(
            company,
            role,
            location,
            appliedDate,
            interviewDate,
            statusCell,
            action
        );

        table.appendChild(row);
    });
}




// ==========================================
// 4. DASHBOARD STATISTICS
// ==========================================

function updateStatistics(applications) {
    document.getElementById("totalCount").textContent =
        applications.length;

    document.getElementById("appliedCount").textContent =
        applications.filter(app => app.status === "Applied").length;

    document.getElementById("interviewCount").textContent =
        applications.filter(app =>
            app.status === "Interview Scheduled"
        ).length;

    document.getElementById("offerCount").textContent =
        applications.filter(app => app.status === "Offer").length;
}

// ==========================================
// 5. OPEN EDIT FORM
// ==========================================

function openEditForm(application) {
    document.getElementById("editApplicationId").value =
        application.id;

    document.getElementById("editCompanyName").value =
        application.company_name;

    document.getElementById("editRole").value =
        application.role;

    document.getElementById("editLocation").value =
        application.location || "";

    document.getElementById("editStatus").value =
        application.status;

    document.getElementById("editAppliedDate").value =
        application.applied_date || "";

    document.getElementById("editInterviewDate").value =
        application.interview_date || "";

    document.getElementById("editNotes").value =
        application.notes || "";

    document.getElementById("editFormSection").hidden = false;

    document.getElementById("editFormSection").scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// 6. SAVE EDITED APPLICATION
// ==========================================

async function saveEditedApplication(event) {
    event.preventDefault();

    const applicationId =
        document.getElementById("editApplicationId").value;
const companyName = document.getElementById("editCompanyName").value.trim();
const role = document.getElementById("editRole").value.trim();

if (!companyName || !role) {
    alert("Company name and job role cannot be empty.");
    return;
}
    const updatedApplication = {
    company_name: companyName,
    role: role,
    location: document.getElementById("editLocation").value.trim(),
    status: document.getElementById("editStatus").value,
    applied_date: document.getElementById("editAppliedDate").value,
    interview_date: document.getElementById("editInterviewDate").value,
    notes: document.getElementById("editNotes").value.trim()
};

    try {
        const response = await fetch(
            `${API_URL}/${applicationId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedApplication)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to save changes");
        }

        alert("Application updated successfully!");

        document.getElementById("editApplicationForm").reset();
        document.getElementById("editFormSection").hidden = true;

        await loadApplications();

    } catch (error) {
        alert(error.message);
    }
}

// ==========================================
// 7. INITIALIZE FRONTEND
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // Search
    document.getElementById("searchInput")
    .addEventListener("input", () => {
        currentPage = 1;
        filterAndSearchApplications();
    });

document.getElementById("filterStatus")
    .addEventListener("change", () => {
        currentPage = 1;
        filterAndSearchApplications();
    });

document.getElementById("sortApplications")
    .addEventListener("change", () => {
        currentPage = 1;
        filterAndSearchApplications();
    });
    // Load applications
    loadApplications();
    // Previous page
document.getElementById("previousPage").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        filterAndSearchApplications();
    }
});

// Next page
document.getElementById("nextPage").addEventListener("click", () => {
    currentPage++;
    filterAndSearchApplications();
});

    // Show Add form
    document.getElementById("addButton")
        .addEventListener("click", () => {
            document.getElementById("formSection").hidden = false;
        });

    // Hide Add form
    document.getElementById("cancelButton")
        .addEventListener("click", () => {
            document.getElementById("formSection").hidden = true;
        });

    // Hide Edit form
    document.getElementById("cancelEditButton")
        .addEventListener("click", () => {
            document.getElementById("editFormSection").hidden = true;
        });

    // Save Edit form
    document.getElementById("editApplicationForm")
        .addEventListener("submit", saveEditedApplication);

    // Add new application
    document.getElementById("applicationForm")
        .addEventListener("submit", async (event) => {

            event.preventDefault();
        const companyName = document.getElementById("companyName").value.trim();
        const role = document.getElementById("role").value.trim();

        if (!companyName || !role) {
            alert("Company name and job role cannot be empty.");
            return;
            }
            const application = {
                company_name: document.getElementById("companyName").value.trim(),
                role: document.getElementById("role").value.trim(),
                location: document.getElementById("location").value.trim(),
                status: document.getElementById("status").value
            };

            try {
                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(application)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Unable to save application");
                }

                alert("Application added successfully!");

                document.getElementById("applicationForm").reset();
                document.getElementById("formSection").hidden = true;

                await loadApplications();

            } catch (error) {
                alert(error.message);
            }
        });

    // Close Notes Modal
    const closeNotesButton =
        document.getElementById("closeNotesButton");

    const notesModal =
        document.getElementById("notesModal");

    closeNotesButton.addEventListener("click", () => {
        notesModal.style.display = "none";
    });

});
 