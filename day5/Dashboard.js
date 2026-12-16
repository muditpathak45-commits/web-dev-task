const API_BASE_URL = 'https://dummyjson.com';
const PAGE_SIZE = 10;
const DEPARTMENTS = ['Engineering', 'Finance', 'HR', 'Marketing', 'Operations'];
const PROJECT_STATUSES = ['Active', 'Completed', 'In Progress'];

const employees = [];
const state = {
    currentPage: 1,
    editingId: null,
    deletingId: null,
    isLoading: false,
    employeeFormSubmitted: false,
};
let alertTimer = null;

const elements = {
    totalEmployees: document.getElementById('totalEmployees'),
    activeEmployees: document.getElementById('activeEmployees'),
    activeProjects: document.getElementById('activeProjects'),
    unassignedEmployees: document.getElementById('unassignedEmployees'),
    searchInput: document.getElementById('searchInput'),
    departmentFilter: document.getElementById('departmentFilter'),
    statusFilter: document.getElementById('statusFilter'),
    projectStatusFilter: document.getElementById('projectStatusFilter'),
    sortFilter: document.getElementById('sortFilter'),
    employeeTableBody: document.getElementById('employeeTableBody'),
    pagination: document.getElementById('pagination'),
    paginationInfo: document.getElementById('paginationInfo'),
    alertBox: document.getElementById('alertBox'),
    detailModalBody: document.getElementById('detailModalBody'),
    employeeForm: document.getElementById('employeeForm'),
    resetEmployeeFormBtn: document.getElementById('resetEmployeeFormBtn'),
    employeeNameError: document.getElementById('employeeNameError'),
    employeeEmailError: document.getElementById('employeeEmailError'),
    employeeMobileError: document.getElementById('employeeMobileError'),
    employeeDepartmentError: document.getElementById('employeeDepartmentError'),
    employeeJoiningDateError: document.getElementById('employeeJoiningDateError'),
    employeeStatusError: document.getElementById('employeeStatusError'),
    employeeFormTitle: document.getElementById('employeeFormTitle'),
    formError: document.getElementById('formError'),
    addEmployeeBtn: document.getElementById('addEmployeeBtn'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
    employeeName: document.getElementById('employeeName'),
    employeeEmail: document.getElementById('employeeEmail'),
    employeeMobile: document.getElementById('employeeMobile'),
    employeeDepartment: document.getElementById('employeeDepartment'),
    employeeJoiningDate: document.getElementById('employeeJoiningDate'),
    employeeStatus: document.getElementById('employeeStatus'),
};

const employeeFormFields = {
    name: { input: elements.employeeName, error: elements.employeeNameError },
    email: { input: elements.employeeEmail, error: elements.employeeEmailError },
    mobile: { input: elements.employeeMobile, error: elements.employeeMobileError },
    department: { input: elements.employeeDepartment, error: elements.employeeDepartmentError },
    joiningDate: { input: elements.employeeJoiningDate, error: elements.employeeJoiningDateError },
    status: { input: elements.employeeStatus, error: elements.employeeStatusError },
};

const today = new Date();
const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
const lastDayOfNextMonth = new Date(
    nextMonth.getFullYear(),
    nextMonth.getMonth() + 1,
    0
).getDate();
nextMonth.setDate(Math.min(today.getDate(), lastDayOfNextMonth));
elements.employeeJoiningDate.max = [
    nextMonth.getFullYear(),
    String(nextMonth.getMonth() + 1).padStart(2, '0'),
    String(nextMonth.getDate()).padStart(2, '0')
].join('-');

function normalizeValue(value) {
    return String(value || '').trim().toLowerCase();
}

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value === undefined || value === null ? '' : value);
    return div.innerHTML;
}

function formatDisplayDate(dateValue) {
    if (!dateValue) return 'N/A';

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).format(date).replace(/ /g, '-');
}

function formatProjectSummary(employee) {
    return String(Array.isArray(employee.projects) ? employee.projects.length : 0);
}

function projectBadgeClass(status) {
    const normalizedStatus = normalizeValue(status);
    if (normalizedStatus === 'active') return 'text-bg-success';
    if (normalizedStatus === 'in progress') return 'text-bg-warning';
    return 'text-bg-secondary';
}

function getProjectFilterMatches(employee, projectFilterValue) {
    if (projectFilterValue === 'All') return true;

    const projects = Array.isArray(employee.projects) ? employee.projects : [];
    const selectedCount = Number(projectFilterValue);
    if (projectFilterValue !== '' && Number.isInteger(selectedCount)) {
        return projects.length === selectedCount;
    }

    return projects.some(function (project) {
        return normalizeValue(project && project.status) === normalizeValue(projectFilterValue);
    });
}

function showAlert(message, type, isRetryable) {
    const box = elements.alertBox;
    clearTimeout(alertTimer);

    if (!message) {
        box.textContent = '';
        box.className = 'alert d-none';
        return;
    }

    const alertClass = type === 'success' ? 'alert-success' : type === 'error' ? 'alert-danger' : 'alert-warning';
    box.className = 'alert ' + alertClass;

    const retryButtonMarkup = isRetryable
        ? '<button type="button" id="retryLoadBtn" class="btn btn-sm btn-outline-danger ms-3">Retry</button>'
        : '';

    box.innerHTML = escapeHtml(message) + retryButtonMarkup;

    if (isRetryable) {
        document.getElementById('retryLoadBtn').addEventListener('click', loadEmployees);
    }

    if (type === 'success') {
        alertTimer = setTimeout(function () {
            showAlert('', 'success', false);
        }, 3000);
    }
}

function buildProjectList(seed) {
    const count = seed % 7 === 0 ? 0 : (seed % 7) % 4 + 1;
    return Array.from({ length: count }, function (_, index) {
        return {
            name: 'Project ' + seed + '-' + (index + 1),
            status: PROJECT_STATUSES[(seed + index) % 3]
        };
    });
}

function buildJoiningDate(seed) {
    const year = 2021 + (seed % 5);
    const month = String((seed * 3) % 12 + 1).padStart(2, '0');
    const day = String((seed * 7) % 28 + 1).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

function mapApiUserToEmployee(user) {
    const id = user.id || Date.now();
    const fullName = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Employee';

    return {
        id: id,
        name: fullName,
        email: user.email || fullName.toLowerCase().replace(/\s+/g, '.') + '@example.com',
        mobile: user.mobile || user.phone || '0000000000',
        department: DEPARTMENTS.includes(user.department) ? user.department : DEPARTMENTS[id % 5],
        joiningDate: user.joiningDate || buildJoiningDate(id),
        status: user.status || (id % 2 === 0 ? 'Active' : 'Inactive'),
        projects: Array.isArray(user.projects) ? user.projects : buildProjectList(id)
    };
}

async function apiRequest(path, options) {
    const response = await fetch(API_BASE_URL + path, options);
    if (!response.ok) {
        throw new Error('Request failed with status ' + response.status);
    }
    return response.json();
}

async function getEmployees() {
    const payload = await apiRequest('/users?limit=50');
    const users = Array.isArray(payload.users) ? payload.users : [];

    if (!users.length) {
        throw new Error('No employee data returned');
    }

    return users.map(mapApiUserToEmployee);
}

async function getEmployeeById(id) {
    const localEmployee = employees.find(function (item) {
        return item.id === id;
    });

    if (!localEmployee) return null;
    if (localEmployee.local) return localEmployee;

    const fresh = mapApiUserToEmployee(await apiRequest('/users/' + id));
    return { ...fresh, ...localEmployee };
}

async function createEmployee(values) {
    await apiRequest('/users/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
    });

    return { ...values, id: Date.now(), projects: [], local: true };
}

async function updateEmployee(id, values) {
    const existing = employees.find(function (item) {
        return item.id === id;
    });
    if (!existing) throw new Error('Employee not found');

    if (!existing.local) {
        await apiRequest('/users/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values)
        });
    }

    return { ...existing, ...values };
}

async function deleteEmployee(id) {
    const existing = employees.find(function (item) {
        return item.id === id;
    });

    if (existing && !existing.local) {
        await apiRequest('/users/' + id, { method: 'DELETE' });
    }

    return true;
}

function getFilteredEmployees() {
    const searchValue = normalizeValue(elements.searchInput.value);
    const departmentValue = elements.departmentFilter.value;
    const statusValue = elements.statusFilter.value;
    const projectFilterValue = elements.projectStatusFilter.value;
    const sortValue = elements.sortFilter.value;

    const filtered = employees.filter(function (employee) {
        const matchSearch = !searchValue ||
            normalizeValue(employee.name).includes(searchValue) ||
            normalizeValue(employee.email).includes(searchValue);

        const matchDepartment = departmentValue === 'All' || normalizeValue(employee.department) === normalizeValue(departmentValue);
        const matchStatus = statusValue === 'All' || normalizeValue(employee.status) === normalizeValue(statusValue);
        const matchProjectFilter = getProjectFilterMatches(employee, projectFilterValue);

        return matchSearch && matchDepartment && matchStatus && matchProjectFilter;
    });

    return filtered.sort(function (a, b) {
        switch (sortValue) {
            case 'nameAsc':
                return a.name.localeCompare(b.name);
            case 'nameDesc':
                return b.name.localeCompare(a.name);
            case 'projectsAsc':
                return (a.projects || []).length - (b.projects || []).length;
            case 'projectsDesc':
                return (b.projects || []).length - (a.projects || []).length;
            case 'joiningAsc':
                return new Date(a.joiningDate) - new Date(b.joiningDate);
            case 'joiningDesc':
                return new Date(b.joiningDate) - new Date(a.joiningDate);
            case 'statusAsc':
                return normalizeValue(a.status).localeCompare(normalizeValue(b.status));
            case 'statusDesc':
                return normalizeValue(b.status).localeCompare(normalizeValue(a.status));
            default:
                return 0;
        }
    });
}

function updateDashboardStats() {
    elements.totalEmployees.textContent = employees.length;

    elements.activeEmployees.textContent = employees.filter(function (employee) {
        return normalizeValue(employee.status) === 'active';
    }).length;

    elements.activeProjects.textContent = employees.reduce(function (total, employee) {
        const projectList = Array.isArray(employee.projects) ? employee.projects : [];
        return total + projectList.filter(function (project) {
            return normalizeValue(project.status) === 'active';
        }).length;
    }, 0);

    elements.unassignedEmployees.textContent = employees.filter(function (employee) {
        return !employee.projects || employee.projects.length === 0;
    }).length;
}

function renderPagination(filteredEmployees) {
    const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));

    elements.pagination.innerHTML = '';

    const previousItem = document.createElement('li');
    previousItem.className = 'page-item ' + (state.currentPage === 1 ? 'disabled' : '');
    previousItem.innerHTML = '<button class="page-link" type="button" aria-label="Previous" ' + (state.currentPage === 1 ? 'disabled' : '') + '>Previous</button>';
    previousItem.querySelector('button').addEventListener('click', function () {
        if (state.currentPage > 1) {
            state.currentPage -= 1;
            renderDashboard();
        }
    });
    elements.pagination.appendChild(previousItem);

    for (let page = 1; page <= totalPages; page += 1) {
        const pageItem = document.createElement('li');
        pageItem.className = 'page-item ' + (page === state.currentPage ? 'active' : '');
        pageItem.innerHTML = '<button class="page-link" type="button" aria-label="Page ' + page + '">' + page + '</button>';
        pageItem.querySelector('button').addEventListener('click', function () {
            state.currentPage = page;
            renderDashboard();
        });
        elements.pagination.appendChild(pageItem);
    }

    const nextItem = document.createElement('li');
    nextItem.className = 'page-item ' + (state.currentPage === totalPages ? 'disabled' : '');
    nextItem.innerHTML = '<button class="page-link" type="button" aria-label="Next" ' + (state.currentPage === totalPages ? 'disabled' : '') + '>Next</button>';
    nextItem.querySelector('button').addEventListener('click', function () {
        if (state.currentPage < totalPages) {
            state.currentPage += 1;
            renderDashboard();
        }
    });
    elements.pagination.appendChild(nextItem);

    const totalCount = filteredEmployees.length;
    if (!totalCount) {
        elements.paginationInfo.textContent = 'No employees found';
        return;
    }

    const startItem = (state.currentPage - 1) * PAGE_SIZE + 1;
    const endItem = Math.min(state.currentPage * PAGE_SIZE, totalCount);
    elements.paginationInfo.textContent = 'Showing ' + startItem + '-' + endItem + ' of ' + totalCount;
}

function renderTable(filteredEmployees) {
    const tableBody = elements.employeeTableBody;
    tableBody.innerHTML = '';

    if (!filteredEmployees.length) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No employees found.</td></tr>';
        return;
    }

    const startIndex = (state.currentPage - 1) * PAGE_SIZE;
    const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + PAGE_SIZE);

    paginatedEmployees.forEach(function (employee) {
        const isActive = normalizeValue(employee.status) === 'active';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${escapeHtml(employee.name)}</strong></td>
            <td>${escapeHtml(employee.email)}</td>
            <td>${escapeHtml(employee.department)}</td>
            <td class="project-status-column">${formatProjectSummary(employee)}</td>
            <td class="status-column">
                <div class="employee-status-control">
                    
                    <button type="button" class="status-switch" role="switch" aria-checked="${isActive}" aria-label="Toggle employee status" data-action="toggle-status" data-id="${employee.id}"></button>
                </div>
            </td>
            <td class="action-column">
                <button type="button" class="btn btn-sm me-1 view-btn" aria-label="View" title="View" data-action="view" data-id="${employee.id}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button>
                <button type="button" class="btn btn-sm me-1 edit-btn" aria-label="Edit" title="Edit" data-action="edit" data-id="${employee.id}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button>
                <button type="button" class="btn btn-sm delete-btn" aria-label="Delete" title="Delete" data-action="delete" data-id="${employee.id}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg></button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderDashboard() {
    updateDashboardStats();

    const filteredEmployees = getFilteredEmployees();

    const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));
    state.currentPage = Math.min(Math.max(state.currentPage, 1), totalPages);

    renderTable(filteredEmployees);
    renderPagination(filteredEmployees);
}

function toggleEmployeeStatus(employeeId) {
    const employee = employees.find(function (item) {
        return item.id === employeeId;
    });
    if (!employee) return;

    employee.status = normalizeValue(employee.status) === 'active' ? 'Inactive' : 'Active';
    renderDashboard();
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.add('show');
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('show');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    const openedModals = document.querySelectorAll('.modal.show');
    document.body.classList.toggle('modal-open', openedModals.length > 0);
}

async function showEmployeeDetails(employeeId) {
    let employee;

    try {
        employee = await getEmployeeById(employeeId);
    } catch (error) {
        showAlert('Unable to load employee details. Please try again.', 'error', false);
        return;
    }

    if (!employee) return;

    const employeeStatus = String(employee.status || '').trim() || 'Unknown';
    const employeeStatusClass = normalizeValue(employeeStatus) === 'active'
        ? 'text-bg-success'
        : normalizeValue(employeeStatus) === 'inactive'
            ? 'text-bg-danger'
            : 'text-bg-secondary';
    const projects = Array.isArray(employee.projects) ? employee.projects : [];
    const projectsMarkup = projects.length
        ? '<ul class="project-details-list">' + projects.map(function (project) {
            const projectStatus = String(project.status || 'Unknown').trim();
            return '<li><span>' + escapeHtml(project.name || 'Project') + '</span><span class="badge '
                + projectBadgeClass(projectStatus) + '">' + escapeHtml(projectStatus) + '</span></li>';
        }).join('') + '</ul>'
        : '<span class="text-muted">No projects</span>';

elements.detailModalBody.innerHTML = `
    <div class="row g-3">
        <div class="col-md-6">
            <strong>Name:</strong>
            <div>${escapeHtml(employee.name)}</div>
        </div>

        <div class="col-md-6">
            <strong>Email:</strong>
            <div>${escapeHtml(employee.email)}</div>
        </div>

        <div class="col-md-6">
            <strong>Department:</strong>
            <div>${escapeHtml(employee.department)}</div>
        </div>

        <div class="col-md-6">
            <strong>Status:</strong>
            <div>
                <span class="badge ${employeeStatusClass}">
                    ${escapeHtml(employeeStatus)}
                </span>
            </div>
        </div>

        <div class="col-md-6">
            <strong>Mobile:</strong>
            <div>${escapeHtml(employee.mobile)}</div>
        </div>

        <div class="col-12">
            <strong>Projects (${projects.length}):</strong>
            <div class="mt-2">${projectsMarkup}</div>
        </div>
    </div>
`;

openModal('detailModal');

}

function resetEmployeeForm() {
    elements.employeeForm.reset();
    state.editingId = null;
    state.employeeFormSubmitted = false;
    elements.employeeFormTitle.textContent = 'Add Employee';
    elements.formError.classList.add('d-none');
    elements.formError.textContent = '';
    renderEmployeeFieldErrors({});
}

function populateFormForEdit(employeeId) {
    const employee = employees.find(function (item) {
        return item.id === employeeId;
    });

    if (!employee) return;

    state.editingId = employee.id;
    state.employeeFormSubmitted = false;
    elements.employeeFormTitle.textContent = 'Edit Employee';
    elements.employeeName.value = employee.name;
    elements.employeeEmail.value = employee.email;
    elements.employeeMobile.value = String(employee.mobile || '').replace(/\D/g, '').slice(-10);
    elements.employeeDepartment.value = employee.department;
    elements.employeeJoiningDate.value = employee.joiningDate;
    elements.employeeStatus.value = employee.status;
    elements.formError.classList.add('d-none');
    elements.formError.textContent = '';
    renderEmployeeFieldErrors({});
    openModal('employeeFormModal');
}

function getEmployeeFormValues() {
    return {
        name: elements.employeeName.value.trim(),
        email: elements.employeeEmail.value.trim(),
        mobile: elements.employeeMobile.value.trim(),
        department: elements.employeeDepartment.value,
        joiningDate: elements.employeeJoiningDate.value,
        status: elements.employeeStatus.value
    };
}

function validateEmployeeForm(values) {
    const errors = {};

    if (values.name.length < 3 || !/^\p{L}+(?: \p{L}+)*$/u.test(values.name)) {
        errors.name = 'Enter at least 3 letters. Use only letters and single spaces.';
    }

    if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = 'Enter a valid email address.';
    } else {
        const emailTaken = employees.some(function (employee) {
            return normalizeValue(employee.email) === normalizeValue(values.email) && employee.id !== state.editingId;
        });
        if (emailTaken) errors.email = 'This email is already used by another employee.';
    }

    if (!/^[0-9]{10}$/.test(values.mobile)) {
        errors.mobile = 'Enter a 10-digit mobile number.';
    }

    if (!values.department) {
        errors.department = 'Select a department.';
    }

    if (!values.joiningDate || Number.isNaN(new Date(values.joiningDate).getTime())) {
        errors.joiningDate = 'Enter joining date.';
    } else if (values.joiningDate > elements.employeeJoiningDate.max) {
        errors.joiningDate = 'Joining date cannot be more than one month in the future.';
    }

    if (!values.status) {
        errors.status = 'Select an employee status.';
    }

    return errors;
}

function renderEmployeeFieldErrors(errors) {
    Object.keys(employeeFormFields).forEach(function (fieldName) {
        const field = employeeFormFields[fieldName];
        const message = errors[fieldName] || '';
        field.error.textContent = message;
        field.input.classList.toggle('is-invalid', Boolean(message));

        if (message) {
            field.input.setAttribute('aria-invalid', 'true');
        } else {
            field.input.removeAttribute('aria-invalid');
        }
    });
}

async function handleEmployeeSubmit(event) {
    event.preventDefault();
    state.employeeFormSubmitted = true;
    elements.formError.classList.add('d-none');
    elements.formError.textContent = '';
    const values = getEmployeeFormValues();
    const errors = validateEmployeeForm(values);
    renderEmployeeFieldErrors(errors);

    if (Object.keys(errors).length) {
        return;
    }

    const payload = {
        ...values,
        mobile: values.mobile.replace(/\D/g, '')
    };

    const submitButton = elements.employeeForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        if (state.editingId !== null) {
            const updated = await updateEmployee(state.editingId, payload);
            const index = employees.findIndex(function (employee) {
                return employee.id === state.editingId;
            });
            if (index !== -1) employees[index] = updated;
        } else {
            const created = await createEmployee(payload);
            employees.unshift(created);
        }

        resetEmployeeForm();
        closeModal('employeeFormModal');
        renderDashboard();
        showAlert('Employee saved successfully.', 'success', false);
    } catch (saveError) {
        elements.formError.textContent = 'Unable to save employee. Please try again.';
        elements.formError.classList.remove('d-none');
    } finally {
        submitButton.disabled = false;
    }
}

function confirmDeleteEmployee(employeeId) {
    state.deletingId = employeeId;
    openModal('deleteModal');
}

async function handleDeleteConfirmation() {
    if (state.deletingId === null) return;

    const idToDelete = state.deletingId;

    try {
        await deleteEmployee(idToDelete);

        const index = employees.findIndex(function (employee) {
            return employee.id === idToDelete;
        });
        if (index !== -1) {
            employees.splice(index, 1);
        }

        state.deletingId = null;
        closeModal('deleteModal');
        renderDashboard();
        showAlert('Employee deleted successfully.', 'success', false);
    } catch (error) {
        state.deletingId = null;
        closeModal('deleteModal');
        showAlert('Unable to delete employee. Please try again.', 'error', false);
    }
}

function showLoadingState() {
    showAlert('', 'warning', false);
    elements.employeeTableBody.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">' +
        '<div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>' +
        'Loading employees...</td></tr>';
    elements.pagination.innerHTML = '';
    elements.paginationInfo.textContent = '';
}

function showErrorState() {
    employees.splice(0, employees.length);
    updateDashboardStats();
    elements.employeeTableBody.innerHTML =
        '<tr><td colspan="6" class="text-center text-danger py-4">Unable to load employees.</td></tr>';
    elements.pagination.innerHTML = '';
    elements.paginationInfo.textContent = '';
    showAlert('Unable to load employees.', 'error', true);
}

async function loadEmployees() {
    state.isLoading = true;
    showLoadingState();

    try {
        const loadedEmployees = await getEmployees();
        employees.splice(0, employees.length, ...loadedEmployees);
        state.currentPage = 1;
        showAlert('', 'success', false);
        renderDashboard();
    } catch (error) {
        console.error(error);
        showErrorState();
    } finally {
        state.isLoading = false;
    }
}

function bindEvents() {
    [elements.departmentFilter, elements.statusFilter, elements.projectStatusFilter, elements.sortFilter].forEach(function (select) {
        select.addEventListener('change', function () {
            state.currentPage = 1;
            renderDashboard();
        });
    });

    elements.searchInput.addEventListener('input', function () {
        state.currentPage = 1;
        renderDashboard();
    });

    elements.addEmployeeBtn.addEventListener('click', function () {
        resetEmployeeForm();
        openModal('employeeFormModal');
    });

    elements.employeeForm.addEventListener('submit', handleEmployeeSubmit);
    const revalidateEmployeeForm = function () {
        elements.formError.classList.add('d-none');
        elements.formError.textContent = '';

        if (state.employeeFormSubmitted) {
            renderEmployeeFieldErrors(validateEmployeeForm(getEmployeeFormValues()));
        }
    };
    elements.employeeForm.addEventListener('input', revalidateEmployeeForm);
    elements.employeeForm.addEventListener('change', revalidateEmployeeForm);
    elements.resetEmployeeFormBtn.addEventListener('click', function () {
        if (state.editingId !== null) {
            populateFormForEdit(state.editingId);
            return;
        }

        elements.employeeForm.reset();
        state.employeeFormSubmitted = false;
        elements.formError.classList.add('d-none');
        elements.formError.textContent = '';
        renderEmployeeFieldErrors({});
    });
    elements.confirmDeleteBtn.addEventListener('click', handleDeleteConfirmation);

    document.body.addEventListener('click', function (event) {
        const actionTarget = event.target.closest('[data-action]');
        if (actionTarget) {
            const action = actionTarget.getAttribute('data-action');
            const employeeId = Number(actionTarget.getAttribute('data-id'));

            if (action === 'toggle-status') {
                toggleEmployeeStatus(employeeId);
                return;
            }
            if (action === 'view') showEmployeeDetails(employeeId);
            if (action === 'edit') populateFormForEdit(employeeId);
            if (action === 'delete') confirmDeleteEmployee(employeeId);
        }

        const closeTrigger = event.target.closest('[data-close]');
        if (closeTrigger) {
            closeModal(closeTrigger.getAttribute('data-close'));
        }
    });
}

function initializeDefaults() {
    elements.departmentFilter.value = 'All';
    elements.statusFilter.value = 'All';
    elements.projectStatusFilter.value = 'All';
    elements.sortFilter.value = 'nameAsc';
}

function init() {
    initializeDefaults();
    bindEvents();
    loadEmployees();
}

init();