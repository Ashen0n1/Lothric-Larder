const searchBtn = document.getElementById("search-btn");
const mealList = document.getElementById("meal-grid");
const resultTitle = document.getElementById("result-title");
const ingredientInput = document.getElementById("ingredient-input");

// Modal Elements
const modal = document.getElementById("recipe-modal");
const modalBody = document.getElementById("modal-body");
const closeBtn = document.getElementById("close-btn");

// --- EVENT LISTENERS ---
searchBtn.addEventListener("click", getMealList);
ingredientInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getMealList();
});

// Close Modal Logic
closeBtn.addEventListener("click", () => {
  modal.classList.remove("open");
});

// Event Delegation: Listen for clicks on the LIST
mealList.addEventListener("click", async (e) => {
  e.preventDefault();

  // DEBUG LOG 1: Check what was clicked
  console.log("You clicked:", e.target);

  // Did they click the "Inspect Item" button?
  if (e.target.classList.contains("recipe-btn")) {
    console.log("✅ Button detected!"); // DEBUG LOG 2

    const mealItem = e.target.parentElement.parentElement;
    const mealId = mealItem.dataset.id;
    console.log("🆔 Meal ID found:", mealId); // DEBUG LOG 3

    // Summon the details
    await getRecipeDetails(mealId);
  } else {
    console.log("❌ You missed the button.");
  }
});

// --- FUNCTIONS ---

async function getMealList() {
  let searchInputTxt = ingredientInput.value.trim().toLowerCase();

  const ingredientFixes = {
    potato: "potatoes",
    tomato: "tomatoes",
    onion: "onions",
    egg: "eggs",
    carrot: "carrots",
    apple: "apples",
    banana: "bananas",
    bread: "bread",
    cheese: "cheese",
    chicken: "chicken",
    fish: "fish",
    flour: "flour",
    garlic: "garlic",
    lettuce: "lettuce",
    milk: "milk",
    oil: "oil",
    pepper: "pepper",
    rice: "rice",
    salt: "salt",
    sugar: "sugar",
    tomato: "tomatoes",
    water: "water",
    wine: "wine",
    berry: "berries",
  };
  if (ingredientFixes[searchInputTxt]) {
    searchInputTxt = ingredientFixes[searchInputTxt];
  }
  if (searchInputTxt.length === 0) return;

  resultTitle.textContent = "Summoning recipes...";
  mealList.innerHTML = "";

  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?i=${searchInputTxt}`,
    );
    const data = await response.json();

    let html = "";
    if (data.meals) {
      data.meals.forEach((meal) => {
        html += `
                    <div class="meal-card" data-id="${meal.idMeal}">
                        <div class="meal-img">
                            <img src="${meal.strMealThumb}" alt="food">
                        </div>
                        <div class="meal-info">
                            <h3>${meal.strMeal}</h3>
                            <a href="#" class="recipe-btn">Inspect Item</a>
                        </div>
                    </div>
                `;
      });
      resultTitle.textContent = `Search Results for: "${searchInputTxt}"`;
    } else {
      resultTitle.textContent = "No meals found.";
    }
    mealList.innerHTML = html;
    localStorage.setItem("bonfireLastSearch", searchInputTxt);
  } catch (error) {
    resultTitle.textContent = "Connection severed.";
  }
}

async function getRecipeDetails(id) {
  // 1. Fetch the full details by ID
  const response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`,
  );
  const data = await response.json();
  const meal = data.meals[0];

  // 2. Format the HTML
  const html = `
        <div class="recipe-category">${meal.strCategory}</div>
        <h2>${meal.strMeal}</h2>
        <div class="instructions">
            <h3>Instructions:</h3>
            <p>${meal.strInstructions}</p>
        </div>
        <div class="recipe-link">
            <a href="${meal.strYoutube}" target="_blank" style="color:#ff7b00">Watch Video Guide &rarr;</a>
        </div>
    `;

  // 3. Inject into Modal and Open it
  modalBody.innerHTML = html;
  modal.classList.add("open");
}

// On Load
window.onload = () => {
  const savedSearch = localStorage.getItem("bonfireLastSearch");
  if (savedSearch) ingredientInput.value = savedSearch;
};
