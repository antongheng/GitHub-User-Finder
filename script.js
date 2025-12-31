const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("search-btn");
const profileContainer = document.getElementById("profile-container");
const errorContainer = document.getElementById("error-container");
const avatar = document.getElementById("avatar");
const nameElement = document.getElementById("name");
const usernameElement = document.getElementById("username");
const bioElement = document.getElementById("bio");
const locationElement = document.getElementById("location");
const joinedDateElement = document.getElementById("joined-date");
const profileLink = document.getElementById("profile-link");
const followers = document.getElementById("followers");
const following = document.getElementById("following");
const repos = document.getElementById("repos");
const companyElement = document.getElementById("company");
const blogElement = document.getElementById("blog");
const twitterElement = document.getElementById("twitter");
const companyContainer = document.getElementById("company-container");
const blogContainer = document.getElementById("blog-container");
const twitterContainer = document.getElementById("twitter-container");
const reposContainer = document.getElementById("repos-container");

const historyBtn = document.getElementById("history-btn");
const historyDropdown = document.getElementById("history-dropdown-content");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

const body = document.querySelector("body");
const toggle = document.querySelector("#toggle");
const sunIcon = document.querySelector(".bx.bxs-sun, .bx.bx.sun");
const moonIcon = document.querySelector(".bx.bx-moon, .bx.bxs-moon");

const historyKey = "githubSearchHistory";

const currentMode = localStorage.getItem("theme");
if (currentMode === "dark") {
  body.classList.replace("light", "dark");
  toggle.checked = true;
  updateIcons(true);
}

toggle.addEventListener("change", () => {
  const isDark = body.classList.toggle("dark");
  body.classList.toggle("light", !isDark);
  localStorage.setItem("theme", isDark ? "dark" : "light");
  updateIcons(isDark);
});

function updateIcons(isDark) {
  sunIcon.className = isDark ? "bx bx-sun" : "bx bxs-sun";
  moonIcon.className = isDark ? "bx bxs-moon" : "bx bx-moon";
}

searchBtn.addEventListener("click", fetchUser);
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchUser();
});

window.addEventListener("DOMContentLoaded", () => {
  const previousUser = localStorage.getItem("lastGithubUser");
  if (previousUser) {
    searchInput.value = previousUser;
    fetchUser();
  }
  
  loadSearchHistory();
});

async function fetchUser() {
  const username = searchInput.value.trim();

  if (!username) return alert("Please enter a username");

  profileContainer.classList.add("hidden");
  errorContainer.classList.add("hidden");

  try {
    const GITHUB_TOKEN = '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';

    const headers = {
      'Accept': 'application/vnd.github.v3+json',
    };

    if (GITHUB_TOKEN && GITHUB_TOKEN !== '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') {
      headers['Authorization'] = `token ${GITHUB_TOKEN}`;
    }

    const response = await fetch(`https://api.github.com/users/${username}`, {
      headers: headers
    });

    if (!response.ok) {
      if (response.status === 403) {
        showRateLimitError();
        return;
      }
      throw new Error("User not found");
    }

    const userData = await response.json();

    addToSearchHistory(username);
    
    localStorage.setItem("lastGithubUser", username);

    displayUserData(userData);
    fetchRepositories(userData.repos_url);
  } catch (error) {
    console.error(error);
    showError();
  }
}

function showRateLimitError() {
  errorContainer.innerHTML = `
    <p><i class="fas fa-exclamation-triangle"></i> GitHub API rate limit exceeded</p>
    <p>Please wait an hour or add a GitHub personal access token for higher limits.</p>
    <p>See documentation for details.</p>
  `;
  errorContainer.classList.remove("hidden");
}

async function fetchRepositories(reposUrl) {
  reposContainer.innerHTML = '<div class="loading-repos">Loading repositories...</div>';

  try {

    const GITHUB_TOKEN = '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';
    const headers = {
      'Accept': 'application/vnd.github.v3+json'
    };

    if (GITHUB_TOKEN && GITHUB_TOKEN !== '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') {
      headers['Authorization'] = `token ${GITHUB_TOKEN}`;
    }

    const response = await fetch(reposUrl + "?per_page=10", {
      headers: headers
    });

    if (response.status === 403) {
      throw new Error("Rate limit exceeded. Please wait or use authentication");
    }

    const repos = await response.json();
    displayRepos(repos);
  } catch (error) {
    reposContainer.innerHTML = `<div class="no-repos">${error.message}</div>`;
  }
}

function displayRepos(repos) {
  if (repos.length === 0) {
    reposContainer.innerHTML = '<div class="no-repos">No repositories found</div>';
    return;
  }

  reposContainer.innerHTML = "";

  repos.forEach((repo) => {
    const repoCard = document.createElement("div");
    repoCard.className = "repo-card";

    const updatedAt = formatDate(repo.updated_at);

    repoCard.innerHTML = `
    <div class="repo-card-content">
      <a href="${repo.html_url}" target="_blank" class="repo-name">
        <i class="fas fa-code-branch"></i> ${repo.name}
      </a>
      <p class="repo-description">${repo.description || "No description available"}</p>
      <div class="repo-meta">
        ${
          repo.language
            ? `
          <div class="repo-meta-item">
            <i class="fas fa-circle"></i> ${repo.language}
          </div>
        `
            : ""
        }
        <div class="repo-meta-item">
          <i class="fas fa-star"></i> ${repo.stargazers_count}
        </div>
        <div class="repo-meta-item">
          <i class="fas fa-code-fork"></i> ${repo.forks_count}
        </div>
        <div class="repo-meta-item">
          <i class="fas fa-history"></i> ${updatedAt}
        </div>
      </div>
    </div>
    `;

    reposContainer.appendChild(repoCard);
  });
}

function displayUserData(user) {
  avatar.src = user.avatar_url;
  nameElement.textContent = user.name || user.login;
  usernameElement.textContent = `@${user.login}`;
  bioElement.textContent = user.bio || "No bio available";

  locationElement.textContent = user.location || "Not specified";
  joinedDateElement.textContent = formatDate(user.created_at);

  profileLink.href = user.html_url;
  followers.textContent = user.followers;
  following.textContent = user.following;
  repos.textContent = user.public_repos;

  if (user.company) companyElement.textContent = user.company;
  else companyElement.textContent = "Not specified";

  if (user.blog) {
    blogElement.textContent = user.blog;
    blogElement.href = user.blog.startsWith("http") ? user.blog : `https://${user.blog}`;
  } else {
    blogElement.textContent = "No website";
    blogElement.href = "#";
  }

  blogContainer.style.display = "flex";

  if (user.twitter_username) {
    twitterElement.textContent = `@${user.twitter_username}`;
    twitterElement.href = `https://twitter.com/${user.twitter_username}`;
  } else {
    twitterElement.textContent = "No X";
    twitterElement.href = "#";
  }

  twitterContainer.style.display = "flex";

  // show the profile
  profileContainer.classList.remove("hidden");
}

function showError() {
  errorContainer.classList.remove("hidden");
  profileContainer.classList.add("hidden");
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

historyBtn.addEventListener("click", toggleHistoryDropdown);
clearHistoryBtn.addEventListener("click", clearSearchHistory);

document.addEventListener("click", (event) => {
  if (!historyDropdown.contains(event.target) && !historyBtn.contains(event.target)) {
    historyDropdown.classList.remove("show");
  }
});

historyDropdown.addEventListener("click", (event) => {
  event.stopPropagation();
});

function toggleHistoryDropdown() {
  historyDropdown.classList.toggle("show");
  if (historyDropdown.classList.contains("show")) {
    loadSearchHistory();
  }
}

function loadSearchHistory() {
  const history = getSearchHistory();
  
  if (history.length === 0) {
    historyList.innerHTML = '<div class="no-history">No search history yet</div>';
    return;
  }
  
  historyList.innerHTML = '';
  
  history.forEach((item, index) => {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";
    historyItem.dataset.username = item.username;
    
    const timestamp = new Date(item.timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    historyItem.innerHTML = `
      <div>
        <div class="username">${item.username}</div>
        <div class="timestamp">${timestamp}</div>
      </div>
      <button class="remove-btn" data-index="${index}">
        <i class="fas fa-times"></i>
      </button>
    `;
    
    historyItem.querySelector(".username").addEventListener("click", (e) => {
      e.stopPropagation();
      searchInput.value = item.username;
      fetchUser();
      historyDropdown.classList.remove("show");
    });
    
    const removeBtn = historyItem.querySelector(".remove-btn");
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeFromHistory(index);
    });
    
    historyList.appendChild(historyItem);
  });
}

function getSearchHistory() {
  const historyJSON = localStorage.getItem(historyKey);
  return historyJSON ? JSON.parse(historyJSON) : [];
}

function saveSearchHistory(history) {
  localStorage.setItem(historyKey, JSON.stringify(history));
}

function addToSearchHistory(username) {
  const history = getSearchHistory();
  
  const existingIndex = history.findIndex(item => item.username.toLowerCase() === username.toLowerCase());
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }
  
  history.unshift({
    username: username,
    timestamp: new Date().toISOString()
  });
  
  if (history.length > 10) {
    history.pop();
  }
  
  saveSearchHistory(history);
  
  if (historyDropdown.classList.contains("show")) {
    loadSearchHistory();
  }
}

function removeFromHistory(index) {
  const history = getSearchHistory();
  if (index >= 0 && index < history.length) {
    history.splice(index, 1);
    saveSearchHistory(history);
    loadSearchHistory();
  }
}

function clearSearchHistory() {
  if (confirm("Are you sure you want to clear all search history?")) {
    localStorage.removeItem(historyKey);
    loadSearchHistory();
  }
}