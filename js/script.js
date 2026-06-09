const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];
const STORAGE_KEY = 'bloodDonorList';

const donorForm = document.getElementById('donorForm');
const donorListEl = document.getElementById('donorList');
const filterBloodGroup = document.getElementById('filterBloodGroup');
const searchInput = document.getElementById('searchInput');
const formMessage = document.getElementById('formMessage');
const contactCard = document.getElementById('contactCard');
const detailName = document.getElementById('detailName');
const detailBloodGroup = document.getElementById('detailBloodGroup');
const detailPhone = document.getElementById('detailPhone');
const detailCity = document.getElementById('detailCity');
const logoutButton = document.getElementById('logoutButton');

function checkAuth() {
  if (sessionStorage.getItem('donorAppLoggedIn') !== 'true') {
    window.location.href = 'login.html';
  }
}

function getDonors() {
  const stored = localStorage.getItem(STORAGE_KEY);
  try {
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Could not parse donors from storage', error);
    return [];
  }
}

function saveDonors(donors) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(donors));
}

function initializeStorage() {
  const donors = getDonors();
  if (donors.length === 0) {
    const defaultDonor = {
      id: Date.now(),
      name: 'Ramesh',
      age: 29,
      bloodGroup: 'O+',
      phone: '9876543210',
      city: 'Hyderabad'
    };
    saveDonors([defaultDonor]);
  }
}

function renderBloodOptions(selectEl, includeAll = false) {
  selectEl.innerHTML = '';
  if (includeAll) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'All blood groups';
    selectEl.appendChild(option);
  }

  BLOOD_GROUPS.forEach((group) => {
    const option = document.createElement('option');
    option.value = group;
    option.textContent = group;
    selectEl.appendChild(option);
  });
}

function getFilteredDonors() {
  const query = searchInput.value.trim().toLowerCase();
  const group = filterBloodGroup.value;
  return getDonors().filter((donor) => {
    const matchesGroup = group ? donor.bloodGroup === group : true;
    const matchesQuery = query
      ? donor.name.toLowerCase().includes(query) ||
        donor.city.toLowerCase().includes(query) ||
        donor.phone.includes(query) ||
        donor.bloodGroup.toLowerCase().includes(query)
      : true;
    return matchesGroup && matchesQuery;
  });
}

function renderDonors() {
  const donors = getFilteredDonors();
  donorListEl.innerHTML = '';

  if (donors.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'donor-card';
    emptyState.innerHTML = '<p>No donors found. Add a new donor to get started.</p>';
    donorListEl.appendChild(emptyState);
    return;
  }

  donors.forEach((donor) => {
    const card = document.createElement('article');
    card.className = 'donor-card';
    card.innerHTML = `
      <div>
        <h3>${donor.name}</h3>
        <p><strong>Blood Group:</strong> ${donor.bloodGroup}</p>
        <p><strong>City:</strong> ${donor.city}</p>
      </div>
      <button class="button button-secondary" type="button">Contact</button>
    `;

    const button = card.querySelector('button');
    button.addEventListener('click', () => showContact(donor));
    donorListEl.appendChild(card);
  });
}

function showContact(donor) {
  detailName.textContent = donor.name;
  detailBloodGroup.textContent = donor.bloodGroup;
  detailPhone.textContent = donor.phone;
  detailCity.textContent = donor.city;
  contactCard.classList.remove('hidden');
}

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.style.color = isError ? '#b00020' : 'var(--muted)';
}

donorForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(donorForm);
  const donor = {
    id: Date.now(),
    name: formData.get('name').trim(),
    age: Number(formData.get('age')),
    bloodGroup: formData.get('bloodGroup'),
    phone: formData.get('phone').trim(),
    city: formData.get('city').trim()
  };

  if (!donor.name || !donor.age || !donor.bloodGroup || !donor.phone || !donor.city) {
    showMessage('Please complete every field before saving.', true);
    return;
  }

  const donors = getDonors();
  donors.unshift(donor);
  saveDonors(donors);
  renderDonors();
  donorForm.reset();
  showMessage('Donor registered successfully.');
});

searchInput.addEventListener('input', renderDonors);
filterBloodGroup.addEventListener('change', renderDonors);
logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem('donorAppLoggedIn');
  window.location.href = 'login.html';
});

function initApp() {
  checkAuth();
  initializeStorage();
  renderBloodOptions(donorBloodGroup);
  renderBloodOptions(filterBloodGroup, true);
  renderDonors();
}

initApp();
