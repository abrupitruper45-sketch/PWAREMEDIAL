const API_URL = 'https://huachitos.cl/api/animales';
const animalList = document.getElementById('animal-list');
const typeFilter = document.getElementById('type');
const showFavoritesBtn = document.getElementById('show-favorites');
const showAllBtn = document.getElementById('show-all');

// Modal
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modal-img');
const modalName = document.getElementById('modal-name');
const modalType = document.getElementById('modal-type');
const modalAge = document.getElementById('modal-age');
const modalRegion = document.getElementById('modal-region');
const modalContact = document.getElementById('modal-contact');
const favoriteBtn = document.getElementById('favorite-btn');
const closeModal = document.getElementById('close-modal');

let animalsData = [];
let currentAnimal = null;

// Favoritos localStorage
let favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];

async function fetchAnimals() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    animalsData = json.data;
    displayAnimals();
  } catch (err) {
    animalList.innerHTML = `<p>Error al cargar los datos.</p>`;
  }
}

function displayAnimals(filteredData = null) {
  const type = typeFilter.value;
  let displayData = filteredData || (type === 'all' ? animalsData : animalsData.filter(a => a.tipo === type));

  animalList.innerHTML = displayData.map(a => `
    <div class="animal-card ${favoritos.includes(a.id) ? 'favorito' : ''}" data-id="${a.id}">
      <img src="${a.imagen}" alt="${a.nombre}">
      <h3>${a.nombre}</h3>
      <p>Tipo: ${a.tipo}</p>
      <p>Edad: ${a.edad}</p>
      <p>Región: ${a.region}</p>
    </div>
  `).join('');

  document.querySelectorAll('.animal-card').forEach(card => {
    card.addEventListener('click', () => showModal(card.dataset.id));
  });
}

function showModal(id) {
  currentAnimal = animalsData.find(a => a.id == id);
  if (!currentAnimal) return;

  modalImg.src = currentAnimal.imagen;
  modalName.textContent = currentAnimal.nombre;
  modalType.textContent = `Tipo: ${currentAnimal.tipo}`;
  modalAge.textContent = `Edad: ${currentAnimal.edad}`;
  modalRegion.textContent = `Región: ${currentAnimal.region}`;
  modalContact.textContent = currentAnimal.contacto ? `Contacto: ${currentAnimal.contacto}` : '';

  favoriteBtn.classList.toggle('favorito', favoritos.includes(currentAnimal.id));
  modal.style.display = 'flex';
}

favoriteBtn.addEventListener('click', () => {
  if (!currentAnimal) return;
  if (favoritos.includes(currentAnimal.id)) {
    favoritos = favoritos.filter(id => id !== currentAnimal.id);
  } else {
    favoritos.push(currentAnimal.id);
  }
  localStorage.setItem('favoritos', JSON.stringify(favoritos));
  favoriteBtn.classList.toggle('favorito');
  displayAnimals();
});

// Cerrar modal
closeModal.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => { if(e.target === modal) modal.style.display = 'none'; });

typeFilter.addEventListener('change', displayAnimals);

// Mostrar favoritos
showFavoritesBtn.addEventListener('click', () => {
  const favAnimals = animalsData.filter(a => favoritos.includes(a.id));
  displayAnimals(favAnimals);
  showFavoritesBtn.style.display = 'none';
  showAllBtn.style.display = 'inline-block';
});

// Volver a todos
showAllBtn.addEventListener('click', () => {
  displayAnimals();
  showAllBtn.style.display = 'none';
  showFavoritesBtn.style.display = 'inline-block';
});

fetchAnimals();

// Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
