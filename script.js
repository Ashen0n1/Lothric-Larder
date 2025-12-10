const searchBtn = document.getElementById('search-btn');
const mealList = document.getElementById('meal-grid');
const resultTitle = document.getElementById('result-title');
const ingredientInput = document.getElementById('ingredient-input');

// 1. Listen for the click
searchBtn.addEventListener('click', getMealList);

// 2. Also listen for "Enter" key in the input box
ingredientInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        getMealList();
    }
});

async function getMealList() {
    let searchInputTxt = ingredientInput.value.trim();
    
    if(searchInputTxt.length === 0) return;

    // Loading State (UI Feedback)
    resultTitle.textContent = "Summoning recipes...";
    mealList.innerHTML = ""; 

    try {
        // Fetch from TheMealDB
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${searchInputTxt}`);
        const data = await response.json();

        let html = "";
        
        if (data.meals) {
            data.meals.forEach(meal => {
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
            resultTitle.textContent = "No meals found. You must forage elsewhere.";
        }

        mealList.innerHTML = html;
        
        // Save to the Bonfire (Local Storage)
        localStorage.setItem('bonfireLastSearch', searchInputTxt);

    } catch (error) {
        console.error("Connection severed:", error);
        resultTitle.textContent = "Failed to connect to the network.";
    }
}

// 3. On Load: Check the Bonfire
window.onload = () => {
    const savedSearch = localStorage.getItem('bonfireLastSearch');
    if(savedSearch) {
        ingredientInput.value = savedSearch;
        // Optional: Auto-search on load
        // getMealList(); 
    }
}