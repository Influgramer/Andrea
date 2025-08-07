document.addEventListener('DOMContentLoaded', () => {
    const mealsContainer = document.getElementById('meals');
    const addFoodForm = document.getElementById('add-food-form');
    const mealSelect = document.getElementById('meal-select');
    const foodNameInput = document.getElementById('food-name');
    const caloriesInput = document.getElementById('calories');
    const foodDatabaseSelect = document.getElementById('food-database');
    const addSelectedFoodBtn = document.getElementById('add-selected-food');
    const totalCaloriesValue = document.getElementById('total-calories-value');

    let foodDatabase = [
        { name: 'Mela', calories: 52 },
        { name: 'Banana', calories: 89 },
        { name: 'Petto di Pollo (100g)', calories: 165 },
        { name: 'Riso Bianco (100g cotto)', calories: 130 },
        { name: 'Salmone (100g)', calories: 208 },
        { name: 'Uovo', calories: 78 },
    ];

    let dailyMeals = {
        mattino: [],
        'spuntino-mattina': [],
        pranzo: [],
        merenda: [],
        cena: [],
    };

    function saveData() {
        localStorage.setItem('dailyMeals', JSON.stringify(dailyMeals));
        localStorage.setItem('foodDatabase', JSON.stringify(foodDatabase));
    }

    function loadData() {
        const savedMeals = JSON.parse(localStorage.getItem('dailyMeals'));
        if (savedMeals) {
            dailyMeals = savedMeals;
        }

        const savedFoodDatabase = JSON.parse(localStorage.getItem('foodDatabase'));
        if (savedFoodDatabase) {
            foodDatabase = savedFoodDatabase;
        }
    }

    function updateTotalCalories() {
        const total = Object.values(dailyMeals).flat().reduce((sum, food) => sum + food.calories, 0);
        totalCaloriesValue.textContent = total;
    }

    function renderFoodDatabase() {
        foodDatabaseSelect.innerHTML = '';
        foodDatabase.forEach((food, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${food.name} (${food.calories} kcal)`;
            foodDatabaseSelect.appendChild(option);
        });
    }

    function renderMeal(mealId) {
        const mealEl = document.getElementById(mealId);
        const foodList = mealEl.querySelector('.food-list');
        foodList.innerHTML = '';

        dailyMeals[mealId].forEach((food, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${food.name} (${food.calories} kcal)</span>
                <button class="remove-food" data-meal="${mealId}" data-index="${index}">Rimuovi</button>
            `;
            foodList.appendChild(li);
        });
    }

    function renderAllMeals() {
        Object.keys(dailyMeals).forEach(renderMeal);
    }

    function addFoodToMeal(food, mealId) {
        dailyMeals[mealId].push(food);
        renderMeal(mealId);
        updateTotalCalories();
        saveData();
    }

    addFoodForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = foodNameInput.value.trim();
        const calories = parseInt(caloriesInput.value);
        const mealId = mealSelect.value;

        if (name && !isNaN(calories) && calories > 0) {
            const newFood = { name, calories };
            addFoodToMeal(newFood, mealId);

            // Aggiungi al database se non esiste già
            if (!foodDatabase.some(f => f.name.toLowerCase() === name.toLowerCase())) {
                foodDatabase.push(newFood);
                renderFoodDatabase();
            }

            foodNameInput.value = '';
            caloriesInput.value = '';
        }
    });

    addSelectedFoodBtn.addEventListener('click', () => {
        const selectedFoodIndex = foodDatabaseSelect.value;
        const mealId = mealSelect.value;
        if (selectedFoodIndex !== null && selectedFoodIndex !== '') {
            const food = foodDatabase[selectedFoodIndex];
            addFoodToMeal(food, mealId);
        }
    });

    mealsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-food')) {
            const mealId = e.target.dataset.meal;
            const index = parseInt(e.target.dataset.index);

            dailyMeals[mealId].splice(index, 1);
            renderMeal(mealId);
            updateTotalCalories();
            saveData();
        }
    });

    // Inizializzazione
    loadData();
    renderAllMeals();
    renderFoodDatabase();
    updateTotalCalories();
});
