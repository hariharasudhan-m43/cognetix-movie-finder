const apiKey = "5d95a11c";

const input = document.getElementById("movie-input");
const searchBtn = document.getElementById("search-btn");
const resultsDiv = document.getElementById("results");
const errorDiv = document.getElementById("error");
const loadingDiv = document.getElementById("loading");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");
const closeModal = document.getElementById("close-modal");

searchBtn.addEventListener("click", searchMovies);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchMovies();
  }
});

async function searchMovies() {
  const query = input.value.trim();

  // Reset UI
  errorDiv.textContent = "";
  resultsDiv.innerHTML = "";
  loadingDiv.classList.remove("show");

  if (!query) {
    errorDiv.textContent = "Please enter a movie title";
    return;
  }

  // Show loading ONCE
  loadingDiv.classList.add("show");
  searchBtn.disabled = true;

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?s=${query}&apikey=${apiKey}`
    );

    const data = await response.json();

    if (data.Response === "False") {
      errorDiv.textContent = data.Error;
      return;
    }

    displayMovies(data.Search);

  } catch (error) {
    errorDiv.textContent = "Something went wrong. Please try again.";
  } finally {
    loadingDiv.classList.remove("show");
    searchBtn.disabled = false;
  }
}




function displayMovies(movies) {
  resultsDiv.innerHTML = "";

  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie-card";

    card.innerHTML = `
      <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450"}" alt="${movie.Title}">
      <div class="movie-info">
        <h3>${movie.Title}</h3>
        <span>${movie.Year} • ${movie.Type}</span>
        <button class="details-btn" data-id="${movie.imdbID}">
          View Details
        </button>
      </div>
    `;

    resultsDiv.appendChild(card);
  });

  attachDetailEvents();
}

function attachDetailEvents() {
  const buttons = document.querySelectorAll(".details-btn");

  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      const imdbID = btn.getAttribute("data-id");
      fetchMovieDetails(imdbID);
    });
  });
}

async function fetchMovieDetails(id) {
  modal.classList.remove("hidden");
  modalBody.innerHTML = "<p>Loading details...</p>";

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?i=${id}&apikey=${apiKey}`
    );
    const data = await response.json();

    modalBody.innerHTML = `
      <img src="${data.Poster !== "N/A" ? data.Poster : "https://via.placeholder.com/300x450"}" alt="${data.Title}">
      <h2>${data.Title}</h2>
      <p><strong>Year:</strong> ${data.Year}</p>
      <p><strong>Genre:</strong> ${data.Genre}</p>
      <p><strong>Rating:</strong> ${data.imdbRating}</p>
      <p><strong>Plot:</strong> ${data.Plot}</p>
    `;
  } catch {
    modalBody.innerHTML = "<p>Failed to load details.</p>";
  }
}



closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.add("hidden");
  }
});
