const API_KEY = "c89b72abd510f5c5ce55eddf99cd8397";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const container = document.getElementById("moviesContainer");
const modal = document.getElementById("movieModal");
const modalBody = document.getElementById("modalBody");

function toggleTheme() {
  document.body.classList.toggle("dark");
}

function closeModal() {
  modal.style.display = "none";
  modalBody.innerHTML = "";
}

window.onclick = function(e) {
  if (e.target == modal) closeModal();
};

function createMovieCard(movie) {
  const poster = movie.poster_path ? IMG_BASE + movie.poster_path : "https://via.placeholder.com/200x300";
  const card = document.createElement("div");
  card.className = "movie-card";
  card.innerHTML = `
    <img src="${poster}" alt="${movie.title}">
    <h3>${movie.title}</h3>
    <p>${movie.release_date || ""}</p>
    <button onclick="openModal(${movie.id})">More Info</button>
  `;
  container.appendChild(card);
}

async function fetchMovies(url) {
  container.innerHTML = "Loading...";
  const res = await fetch(url);
  const data = await res.json();
  container.innerHTML = "";
  data.results.slice(0, 10).forEach(createMovieCard);
}

function loadCategory(type) {
  let url = "";
  if (type === "upcoming") {
    url = `${BASE_URL}/movie/upcoming?api_key=${API_KEY}&language=en-US`;
  } else if (type === "trending") {
    url = `${BASE_URL}/trending/movie/week?api_key=${API_KEY}`;
  } else if (type === "top_rated") {
    url = `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=en-US`;
  }
  fetchMovies(url);
}

async function searchMovies() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) return;
  const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`;
  fetchMovies(url);
}

async function openModal(id) {
  const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`);
  const data = await res.json();

  const trailerRes = await fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`);
  const trailerData = await trailerRes.json();
  const trailer = trailerData.results.find(v => v.type === "Trailer" && v.site === "YouTube");

  modalBody.innerHTML = `
    <h2>${data.title}</h2>
    <p><strong>Overview:</strong> ${data.overview}</p>
    <p><strong>Genres:</strong> ${data.genres.map(g => g.name).join(", ")}</p>
    <p><strong>Runtime:</strong> ${data.runtime} mins</p>
    <p><strong>Release:</strong> ${data.release_date}</p>
    <p><strong>Rating:</strong> ${data.vote_average} / 10</p>
    ${trailer ? `<a href="https://www.youtube.com/watch?v=${trailer.key}" target="_blank">🎬 Watch Trailer</a>` : ''}
  `;
  modal.style.display = "block";
}

// Initial load
loadCategory('upcoming');
