const form = document.getElementById("admissionForm");

const steps = [...document.querySelectorAll(".form-step")];

const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");
const submitBtn = document.getElementById("submitBtn");

const progressBar = document.getElementById("progressBar");
const stepText = document.getElementById("stepText");
const percentage = document.getElementById("percentage");

const errorMessage = document.getElementById("errorMessage");

let currentStep = 0;

const stepNames = [
  "PERSONAL INFORMATION",
  "ACADEMIC INFORMATION",
  "ADDRESS & FAMILY",
  "DOCUMENTS & CONFIRMATION",
];

function showStep(index) {
  currentStep = index;

  steps.forEach((step, i) => {
    step.classList.toggle("active", i === index);
  });

  const progress = ((index + 1) / steps.length) * 100;

  progressBar.style.width = progress + "%";

  percentage.textContent = progress + "%";

  stepText.textContent = `STEP ${index + 1} OF 4 · ${stepNames[index]}`;

  backBtn.disabled = index === 0;

  nextBtn.hidden = index === steps.length - 1;

  submitBtn.hidden = index !== steps.length - 1;

  errorMessage.textContent = "";

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

// VALIDATION

function validateStep() {
  const fields = steps[currentStep].querySelectorAll("input, select, textarea");

  for (const field of fields) {
    if (field.type === "file") continue;

    if (!field.checkValidity()) {
      field.reportValidity();

      return false;
    }
  }

  return true;
}

// NEXT BUTTON

nextBtn.addEventListener("click", () => {
  if (validateStep()) {
    showStep(Math.min(currentStep + 1, 3));
  }
});

// BACK BUTTON

backBtn.addEventListener("click", () => {
  showStep(Math.max(currentStep - 1, 0));
});

// NEPAL PROVINCE DISTRICT MUNICIPALITY DATA

const province = document.getElementById("province");
const district = document.getElementById("district");
const municipality = document.getElementById("municipality");

let provinces = [];
let districts = [];
let localLevels = [];

const dataURL =
  "https://raw.githubusercontent.com/abinrimal/nepal-administrative-divisions-json/main/";

function fillSelect(select, items, placeholder, labelFunction) {
  select.innerHTML = "";

  const first = document.createElement("option");

  first.value = "";
  first.textContent = placeholder;

  select.appendChild(first);

  items.forEach((item) => {
    const option = document.createElement("option");

    option.value = item.code;

    option.textContent = labelFunction(item);

    select.appendChild(option);
  });

  select.disabled = items.length === 0;
}

// LOAD NEPAL DATA

async function loadLocations() {
  try {
    const files = await Promise.all([
      fetch(dataURL + "provinces.json"),
      fetch(dataURL + "districts.json"),
      fetch(dataURL + "local_levels.json"),
    ]);

    if (files.some((response) => !response.ok)) {
      throw new Error("Location data unavailable");
    }

    [provinces, districts, localLevels] = await Promise.all(
      files.map((response) => response.json()),
    );

    fillSelect(province, provinces, "Select province", (p) => p.name_en);
  } catch (error) {
    province.innerHTML = '<option value="">Location data unavailable</option>';

    errorMessage.textContent =
      "Could not load Nepal locations. Check your internet connection.";

    console.error(error);
  }
}

// PROVINCE CHANGE

province.addEventListener("change", () => {
  const selectedProvince = province.value;

  const filteredDistricts = districts.filter(
    (d) => String(d.province_code) === String(selectedProvince),
  );

  fillSelect(district, filteredDistricts, "Select district", (d) => d.name_en);

  fillSelect(municipality, [], "Select municipality", (m) => m.name_en);
});

// DISTRICT CHANGE

district.addEventListener("change", () => {
  const selectedDistrict = district.value;

  const filteredMunicipalities = localLevels.filter(
    (m) => String(m.district_code) === String(selectedDistrict),
  );

  fillSelect(
    municipality,
    filteredMunicipalities,
    "Select municipality / rural municipality",
    (m) => `${m.name_en} (${m.type_en})`,
  );
});

loadLocations();

// PHOTO PREVIEW

document.getElementById("photo").addEventListener("change", (event) => {
  const file = event.target.files[0];

  const preview = document.getElementById("photoPreview");

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image.");

    event.target.value = "";

    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image must be smaller than 5 MB.");

    event.target.value = "";

    return;
  }

  preview.src = URL.createObjectURL(file);

  preview.style.display = "block";
});

// SAME ADDRESS

document.getElementById("sameAddress").addEventListener("change", (event) => {
  if (event.target.checked) {
    const parts = [
      form.elements.street.value,

      municipality.selectedOptions[0]?.textContent,

      district.selectedOptions[0]?.textContent,

      province.selectedOptions[0]?.textContent,
    ];

    form.elements.temporaryAddress.value = parts.filter(Boolean).join(", ");
  } else {
    form.elements.temporaryAddress.value = "";
  }
});

// FILE NAME PREVIEW

document.querySelectorAll(".document-card input").forEach((input) => {
  input.addEventListener("change", () => {
    const label = input.closest(".document-card").querySelector("small");

    if (input.files[0]) {
      label.textContent = input.files[0].name;
    }
  });
});

// SUBMISSION

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateStep()) return;

  const modal = document.getElementById("successModal");

  modal.classList.add("show");
});

// CLOSE SUCCESS MODAL

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("successModal").classList.remove("show");
});

// INITIALIZE

showStep(0);
