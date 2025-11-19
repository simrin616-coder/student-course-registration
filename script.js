/* -----------------------
  Data keys in localStorage:
  - 'students' : array of { name, usn, pass, requestedCourses: [], approvedCourses: [] }
  - 'courses'  : array of course names (strings)
  - 'currentStudent' : usn of logged-in student
  - 'adminLoggedIn' : 'true' when admin logged in
----------------------- */

// ---------- Helpers ----------
function getStudents() {
  return JSON.parse(localStorage.getItem('students') || '[]');
}
function setStudents(arr) {
  localStorage.setItem('students', JSON.stringify(arr));
}
function getCourses() {
  return JSON.parse(localStorage.getItem('courses') || '[]');
}
function setCourses(arr) {
  localStorage.setItem('courses', JSON.stringify(arr));
}

// ---------- Student Registration ----------
function registerStudentAccount() {
  const name = (document.getElementById('regName') || {}).value?.trim();
  const usn  = (document.getElementById('regUSN') || {}).value?.trim();
  const pass = (document.getElementById('regPass') || {}).value;

  if (!name || !usn || !pass) {
    alert('Please fill all fields!');
    return;
  }

  const students = getStudents();
  if (students.some(s => s.usn === usn)) {
    alert('USN already registered!');
    return;
  }

  students.push({ name, usn, pass, requestedCourses: [], approvedCourses: [] });
  setStudents(students);

  alert('Registration successful! Please login.');
  window.location.href = 'index.html';
}

// ---------- Student Login ----------
function studentLogin() {
  const usn = (document.getElementById('loginUSN') || {}).value?.trim();
  const pass = (document.getElementById('loginPass') || {}).value;

  const students = getStudents();
  const student = students.find(s => s.usn === usn && s.pass === pass);

  if (!student) {
    alert('Invalid USN or password!');
    return;
  }

  localStorage.setItem('currentStudent', usn);
  window.location.href = 'student-dashboard.html';
}

// ---------- Ensure student logged in ----------
function ensureLoggedInStudent() {
  const cur = localStorage.getItem('currentStudent');
  if (!cur) {
    alert('Please login first as student.');
    window.location.href = 'index.html';
  }
}

// ---------- Student logout ----------
function studentLogout() {
  localStorage.removeItem('currentStudent');
  window.location.href = 'index.html';
}

// ---------- Load Student Dashboard ----------
function loadStudentDashboard() {
  const usn = localStorage.getItem('currentStudent');
  if (!usn) return;

  const students = getStudents();
  const student = students.find(s => s.usn === usn);
  if (!student) { // safety
    alert('User not found. Please login again.');
    localStorage.removeItem('currentStudent');
    window.location.href = 'index.html';
    return;
  }

  const info = document.getElementById('studentInfo');
  if (info) info.innerText = `${student.name} (${student.usn})`;

  // render course checkboxes
  const courses = getCourses();
  const container = document.getElementById('coursesContainer');
  if (!container) return;

  container.innerHTML = '';
  if (courses.length === 0) {
    container.innerText = 'No courses available. Ask admin to add courses.';
  } else {
    courses.forEach((c, idx) => {
      const id = `course_cb_${idx}`;
      // disable checkbox if already approved
      const approved = student.approvedCourses.includes(c);
      const wrapper = document.createElement('div');
      wrapper.style.marginBottom = '6px';
      wrapper.innerHTML = `<input type="checkbox" id="${id}" value="${c}" ${approved ? 'disabled' : ''}>
                           <label for="${id}">${c}${approved ? ' (Approved)' : ''}</label>`;
      container.appendChild(wrapper);
    });
  }

  renderStudentLists(student);
}

// ---------- Render requested & approved lists ----------
function renderStudentLists(student) {
  const requestedList = document.getElementById('requestedList');
  const approvedList  = document.getElementById('approvedList');

  if (requestedList) {
    requestedList.innerHTML = '';
    (student.requestedCourses || []).forEach(c => {
      const li = document.createElement('li'); li.innerText = c; requestedList.appendChild(li);
    });
    if ((student.requestedCourses || []).length === 0) {
      requestedList.innerHTML = '<li>No requested courses</li>';
    }
  }

  if (approvedList) {
    approvedList.innerHTML = '';
    (student.approvedCourses || []).forEach(c => {
      const li = document.createElement('li'); li.innerText = c; approvedList.appendChild(li);
    });
    if ((student.approvedCourses || []).length === 0) {
      approvedList.innerHTML = '<li>No approved courses</li>';
    }
  }
}

// ---------- Request selected courses (student) ----------
function requestSelectedCourses() {
  const usn = localStorage.getItem('currentStudent');
  if (!usn) { alert('Please login'); window.location.href='index.html'; return; }

  const students = getStudents();
  const student = students.find(s => s.usn === usn);
  if (!student) { alert('Student not found'); return; }

  const container = document.getElementById('coursesContainer');
  if (!container) return;

  const checked = Array.from(container.querySelectorAll('input[type=checkbox]'))
                       .filter(cb => cb.checked && !cb.disabled)
                       .map(cb => cb.value);

  if (checked.length === 0) { alert('Select at least one course'); return; }

  checked.forEach(c => {
    if (!student.approvedCourses.includes(c) && !student.requestedCourses.includes(c)) {
      student.requestedCourses.push(c);
    }
  });

  setStudents(students);
  alert('Request(s) sent to admin');
  renderStudentLists(student);

  // uncheck boxes after request
  container.querySelectorAll('input[type=checkbox]').forEach(cb => cb.checked = false);
}

// ---------- Admin credentials (hard-coded) ----------
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

// ---------- Admin login ----------
function adminLogin() {
  const user = (document.getElementById('adminUser') || {}).value;
  const pass = (document.getElementById('adminPass') || {}).value;

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    localStorage.setItem('adminLoggedIn', 'true');
    window.location.href = 'admin-dashboard.html';
  } else {
    alert('Invalid admin credentials!');
  }
}

// ---------- Ensure admin logged in ----------
function ensureAdminLoggedIn() {
  if (localStorage.getItem('adminLoggedIn') !== 'true') {
    alert('Please login as admin.');
    window.location.href = 'admin.html';
  }
}

// ---------- Admin logout ----------
function adminLogout() {
  localStorage.removeItem('adminLoggedIn');
  window.location.href = 'admin.html';
}

// ---------- Add course (admin) ----------
function addCourse() {
  const val = (document.getElementById('newCourse') || {}).value?.trim();
  if (!val) { alert('Enter course name'); return; }

  const courses = getCourses();
  if (courses.includes(val)) { alert('Course already exists'); return; }

  courses.push(val);
  setCourses(courses);
  alert('Course added');
  (document.getElementById('newCourse') || {}).value = '';
  loadPendingRequests();
  loadStats();
}

// ---------- Load pending requests (admin) ----------
function loadPendingRequests() {
  const students = getStudents();
  const pendingRows = [];

  students.forEach(s => {
    (s.requestedCourses || []).forEach(course => {
      // pending means not in approved
      if (!s.approvedCourses.includes(course)) {
        pendingRows.push({ usn: s.usn, name: s.name, course });
      }
    });
  });

  const tbody = document.getElementById('pendingBody');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (pendingRows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">No pending requests</td></tr>';
    return;
  }

  pendingRows.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.usn}</td>
                    <td>${r.name}</td>
                    <td>${r.course}</td>
                    <td><button data-usn="${r.usn}" data-course="${r.course}">Approve</button></td>`;
    tbody.appendChild(tr);
  });

  // attach listeners
  tbody.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const u = btn.dataset.usn;
      const c = btn.dataset.course;
      approveRequest(u, c);
    });
  });
}

// ---------- Approve request ----------
function approveRequest(usn, course) {
  const students = getStudents();
  const st = students.find(s => s.usn === usn);
  if (!st) { alert('Student not found'); return; }

  // add to approved if not present
  if (!st.approvedCourses.includes(course)) st.approvedCourses.push(course);
  // remove from requestedCourses
  st.requestedCourses = (st.requestedCourses || []).filter(x => x !== course);

  setStudents(students);
  alert(`Approved ${course} for ${st.name}`);
  loadPendingRequests();
  loadStats();
}

// ---------- Load stats (admin) ----------
function loadStats() {
  const courses = getCourses();
  const students = getStudents();
  const tbody = document.getElementById('statsBody');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (courses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="2">No courses</td></tr>';
    return;
  }

  courses.forEach(c => {
    const approvedCount = students.filter(s => (s.approvedCourses || []).includes(c)).length;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c}</td><td>${approvedCount}</td>`;
    tbody.appendChild(tr);
  });
}

/* ---------- Export functions to global so HTML listeners can call them if needed ---------- */
window.registerStudentAccount = registerStudentAccount;
window.studentLogin = studentLogin;
window.ensureLoggedInStudent = ensureLoggedInStudent;
window.studentLogout = studentLogout;
window.loadStudentDashboard = loadStudentDashboard;
window.requestSelectedCourses = requestSelectedCourses;
window.adminLogin = adminLogin;
window.ensureAdminLoggedIn = ensureAdminLoggedIn;
window.adminLogout = adminLogout;
window.addCourse = addCourse;
window.loadPendingRequests = loadPendingRequests;
window.approveRequest = approveRequest;
window.loadStats = loadStats;
