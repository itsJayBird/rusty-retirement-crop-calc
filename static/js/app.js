let cropCounter = 0;
let cropsData = [];

document.addEventListener("DOMContentLoaded", function () {
  const addCropBtn = document.getElementById("add-crop-btn");
  const calculateBtn = document.getElementById("calculate-btn");
  const cropsContainer = document.getElementById("crops-container");

  addCropBtn.addEventListener("click", function () {
    addCropItem();
  });

  calculateBtn.addEventListener("click", function () {
    calculateCropDistribution();
  });

  // Load crops data from backend
  loadCrops();

  // Add initial empty state message
  updateEmptyState();
});

function loadCrops() {
  fetch("/crops")
    .then((response) => response.json())
    .then((data) => {
      if (data.error) {
        console.error("Error loading crops:", data.error);
      } else {
        cropsData = data;
      }
    })
    .catch((error) => {
      console.error("Error fetching crops:", error);
    });
}

function initializeCropDropdown(cropItem) {
  const searchInput = cropItem.querySelector(".crop-search-input");
  const dropdownList = cropItem.querySelector(".crop-dropdown-list");
  const minutesInput = cropItem.querySelector(".time-minutes");
  const secondsInput = cropItem.querySelector(".time-seconds");

  // Filter and display dropdown
  function showDropdown() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    dropdownList.innerHTML = "";

    if (!searchTerm) {
      dropdownList.style.display = "none";
      return;
    }

    const filteredCrops = cropsData.filter((crop) =>
      crop.name.toLowerCase().includes(searchTerm)
    );

    if (filteredCrops.length === 0) {
      dropdownList.style.display = "none";
      return;
    }

    // Limit to 10 results for better UX
    filteredCrops.slice(0, 10).forEach((crop) => {
      const option = document.createElement("div");
      option.className = "crop-dropdown-option";
      option.textContent = crop.name;
      option.addEventListener("click", function () {
        searchInput.value = crop.name;
        const timeParts = crop.time.split(":");
        if (timeParts.length === 2) {
          minutesInput.value = timeParts[0];
          secondsInput.value = timeParts[1];
        }
        dropdownList.style.display = "none";
      });
      dropdownList.appendChild(option);
    });

    dropdownList.style.display = "block";
  }

  // Show dropdown on input
  searchInput.addEventListener("input", showDropdown);

  // Hide dropdown when clicking outside
  document.addEventListener("click", function (e) {
    if (!cropItem.contains(e.target)) {
      dropdownList.style.display = "none";
    }
  });

  // Handle keyboard navigation
  searchInput.addEventListener("keydown", function (e) {
    const options = dropdownList.querySelectorAll(".crop-dropdown-option");
    const currentFocus = dropdownList.querySelector(
      ".crop-dropdown-option.focused"
    );

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (currentFocus) {
        currentFocus.classList.remove("focused");
        const next = currentFocus.nextElementSibling;
        if (next) {
          next.classList.add("focused");
          next.scrollIntoView({ block: "nearest" });
        } else if (options.length > 0) {
          options[0].classList.add("focused");
        }
      } else if (options.length > 0) {
        options[0].classList.add("focused");
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (currentFocus) {
        currentFocus.classList.remove("focused");
        const prev = currentFocus.previousElementSibling;
        if (prev) {
          prev.classList.add("focused");
          prev.scrollIntoView({ block: "nearest" });
        } else if (options.length > 0) {
          options[options.length - 1].classList.add("focused");
        }
      } else if (options.length > 0) {
        options[options.length - 1].classList.add("focused");
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (currentFocus) {
        currentFocus.click();
      }
    } else if (e.key === "Escape") {
      dropdownList.style.display = "none";
    }
  });
}

function addCropItem(cropName = "", timeValue = "") {
  const cropsContainer = document.getElementById("crops-container");
  const cropId = `crop-${cropCounter++}`;

  const cropItem = document.createElement("div");
  cropItem.className = "crop-item";
  cropItem.id = cropId;

  // Parse time value if provided
  let minutes = "";
  let seconds = "";
  if (timeValue) {
    const parts = timeValue.split(":");
    if (parts.length === 2) {
      minutes = parts[0];
      seconds = parts[1];
    }
  }

  cropItem.innerHTML = `
        <div class="crop-dropdown-wrapper">
          <input type="text" 
                 class="crop-search-input" 
                 placeholder="Search crop..." 
                 value="${cropName}"
                 autocomplete="off">
          <div class="crop-dropdown-list" style="display: none;"></div>
        </div>
        <div class="time-inputs-wrapper">
          <input type="number" 
                 class="time-input time-minutes" 
                 placeholder="MM" 
                 min="0" 
                 max="99"
                 value="${minutes}">
          <span class="time-separator">:</span>
          <input type="number" 
                 class="time-input time-seconds" 
                 placeholder="SS" 
                 min="0" 
                 max="59"
                 value="${seconds}">
        </div>
        <button class="btn btn-danger remove-crop-btn">Remove</button>
    `;

  cropsContainer.appendChild(cropItem);

  // Initialize searchable dropdown for this crop item
  initializeCropDropdown(cropItem);

  // Add remove functionality
  const removeBtn = cropItem.querySelector(".remove-crop-btn");
  removeBtn.addEventListener("click", function () {
    cropItem.remove();
    updateEmptyState();
  });

  updateEmptyState();
}

function updateEmptyState() {
  const cropsContainer = document.getElementById("crops-container");
  const existingEmptyState = cropsContainer.querySelector(".empty-state");

  if (cropsContainer.children.length === 0) {
    if (!existingEmptyState) {
      const emptyState = document.createElement("div");
      emptyState.className = "empty-state";
      emptyState.textContent =
        'No crops added yet. Click "Add Crop" to get started.';
      cropsContainer.appendChild(emptyState);
    }
  } else {
    if (existingEmptyState) {
      existingEmptyState.remove();
    }
  }
}

function collectCropData() {
  const crops = {};
  const cropItems = document.querySelectorAll(".crop-item");

  cropItems.forEach((item) => {
    const nameInput = item.querySelector(".crop-search-input");
    const minutesInput = item.querySelector(".time-minutes");
    const secondsInput = item.querySelector(".time-seconds");
    const cropName = nameInput.value.trim();
    const minutes = minutesInput.value.trim();
    const seconds = secondsInput.value.trim();

    if (cropName && minutes !== "" && seconds !== "") {
      // Format seconds to always be 2 digits
      const formattedSeconds = seconds.padStart(2, "0");
      const timeValue = `${minutes}:${formattedSeconds}`;
      crops[cropName] = timeValue;
    }
  });

  return crops;
}

function collectPlotData() {
  return {
    "4x4": parseInt(document.getElementById("plot-4x4").value) || 0,
    "3x3": parseInt(document.getElementById("plot-3x3").value) || 0,
    "2x2": parseInt(document.getElementById("plot-2x2").value) || 0,
    "1x1": parseInt(document.getElementById("plot-1x1").value) || 0,
  };
}

function calculateCropDistribution() {
  const crops = collectCropData();
  const plots = collectPlotData();

  // Validate input
  if (Object.keys(crops).length === 0) {
    alert("Please add at least one crop with a time value.");
    return;
  }

  const totalPlots =
    plots["4x4"] * 16 + plots["3x3"] * 9 + plots["2x2"] * 4 + plots["1x1"] * 1;
  if (totalPlots === 0) {
    alert("Please enter at least one plot.");
    return;
  }

  const payload = {
    crops: crops,
    plots: plots,
  };

  // Disable button and show loading state
  const calculateBtn = document.getElementById("calculate-btn");
  const originalText = calculateBtn.textContent;
  calculateBtn.disabled = true;
  calculateBtn.textContent = "Calculating...";

  fetch("/calculate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.error) {
        alert("Error: " + data.error);
      } else {
        displayResults(data.results, data.total_plots);
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      alert("An error occurred while calculating. Please try again.");
    })
    .finally(() => {
      calculateBtn.disabled = false;
      calculateBtn.textContent = originalText;
    });
}

function displayResults(results, totalPlots) {
  const resultsSection = document.getElementById("results-section");
  const resultsTbody = document.getElementById("results-tbody");
  const totalPlotsDisplay = document.getElementById("total-plots-display");

  // Clear previous results
  resultsTbody.innerHTML = "";

  // Sort results by value (largest to smallest) for better display
  const sortedResults = Object.entries(results).sort((a, b) => b[1] - a[1]);

  // Populate table
  sortedResults.forEach(([crop, plots]) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${crop}</td>
      <td>${plots}</td>
    `;
    resultsTbody.appendChild(row);
  });

  // Display total plots
  const calculatedTotal = Object.values(results).reduce(
    (sum, val) => sum + val,
    0
  );
  totalPlotsDisplay.textContent = `Total Plots: ${calculatedTotal}`;

  // Show results section
  resultsSection.style.display = "block";

  // Scroll to results
  resultsSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
