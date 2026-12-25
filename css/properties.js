// Find the main parts of the page once, then reuse them below.
const filterForm = document.querySelector("#filter-properties-form");
const purposeSelect = document.querySelector("#purpose");
const locationInput = document.querySelector("#filter-location");
const propertyTypeSelect = document.querySelector("#filter-property-type");
const purchaseRangeSelect = document.querySelector("#purchase-price-range");
const rentRangeSelect = document.querySelector("#monthly-rent-range");
const propertyGrid = document.querySelector(".property-grid");
const noPropertiesMessage = document.querySelector("#no-properties");
const addPropertyForm = document.querySelector("#add-property-form");


// ---------------------------------
// Filter controls
// ---------------------------------

function showRangeForSelectedPurpose() {
  const isRentListing = purposeSelect.value === "rent";
  const isAllListings = purposeSelect.value === "all";
  const purchaseRange = document.querySelector(".purchase-range");
  const rentRange = document.querySelector(".rent-range");

  purchaseRange.style.display =
    isRentListing || isAllListings ? "none" : "block";
  rentRange.style.display = isRentListing ? "block" : "none";

  // Only the range that belongs to the selected purpose should remain chosen.
  if (isRentListing) {
    purchaseRangeSelect.value = "";
  } else if (isAllListings) {
    purchaseRangeSelect.value = "";
    rentRangeSelect.value = "";
  } else {
    rentRangeSelect.value = "";
  }
}

function getCardLocation(card) {
  const locationParagraph = [...card.querySelectorAll("p")].find((paragraph) =>
    paragraph.textContent.trim().startsWith("Location:")
  );

  if (!locationParagraph) {
    return "";
  }

  return locationParagraph.textContent.replace(/^Location:\s*/i, "").trim();
}

function parseSelectedRange(rangeSelect) {
  if (!rangeSelect.value) {
    return null;
  }

  const [minimum, maximum] = rangeSelect.value.split("-").map(Number);
  return { minimum, maximum };
}

function cardMatchesFilters(card) {
  const selectedPurpose = purposeSelect.value;
  const enteredLocation = locationInput.value.trim().toLowerCase();
  const selectedPropertyType = propertyTypeSelect.value;
  const selectedRangeControl =
    selectedPurpose === "rent" ? rentRangeSelect : purchaseRangeSelect;
  const selectedRange = parseSelectedRange(selectedRangeControl);
  const cardPrice = Number(card.dataset.price);

  const hasMatchingPurpose =
    selectedPurpose === "all" || card.dataset.purpose === selectedPurpose;

  const hasMatchingLocation =
    !enteredLocation ||
    getCardLocation(card).toLowerCase().includes(enteredLocation);

  const hasMatchingPropertyType =
    !selectedPropertyType ||
    card.dataset.propertyType === selectedPropertyType;

  const hasMatchingPrice =
    !selectedRange ||
    (cardPrice >= selectedRange.minimum && cardPrice <= selectedRange.maximum);

  return (
    hasMatchingPurpose &&
    hasMatchingLocation &&
    hasMatchingPropertyType &&
    hasMatchingPrice
  );
}

function filterPropertyCards() {
  let numberOfVisibleCards = 0;

  document.querySelectorAll(".property-card").forEach((card) => {
    const shouldShowCard = cardMatchesFilters(card);
    card.hidden = !shouldShowCard;

    if (shouldShowCard) {
      numberOfVisibleCards += 1;
    }
  });

  noPropertiesMessage.hidden = numberOfVisibleCards !== 0;
}

function showAllPropertyCards() {
  document.querySelectorAll(".property-card").forEach((card) => {
    card.hidden = false;
  });

  noPropertiesMessage.hidden = true;
}

// Changing an option only changes the controls. Cards wait until submit.
purposeSelect.addEventListener("change", showRangeForSelectedPurpose);

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  filterPropertyCards();
});

filterForm.addEventListener("reset", () => {
  // Wait for the browser's reset action to finish, then update the ranges.
  window.setTimeout(() => {
    showRangeForSelectedPurpose();
    showAllPropertyCards();
  });
});


// ---------------------------------
// Add-property form
// ---------------------------------

function formatPrice(price) {
  return `₹${new Intl.NumberFormat("en-IN").format(price)}`;
}

function makePropertyCard(property) {
  const card = document.createElement("article");
  card.className = "property-card";
  card.dataset.purpose = property.purpose;
  card.dataset.propertyType = property.propertyType;
  card.dataset.price = String(property.price);

  const image = document.createElement("img");
  image.className = "property-photo";
  image.src = property.photoUrl;
  image.alt = `${property.name} property photo`;

  const content = document.createElement("div");
  content.className = "property-card-content";

  const badge = document.createElement("span");
  badge.className =
    `listing-badge ${property.purpose === "rent" ? "rent" : "sale"}`;
  badge.textContent =
    property.purpose === "rent" ? "For rent" : "For sale";

  const heading = document.createElement("h3");
  heading.textContent = property.name;

  const locationParagraph = document.createElement("p");
  const locationLabel = document.createElement("strong");
  locationLabel.textContent = "Location:";
  locationParagraph.append(
    locationLabel,
    document.createTextNode(` ${property.location}`)
  );

  const priceParagraph = document.createElement("p");
  const priceLabel = document.createElement("strong");
  priceLabel.textContent =
    property.purpose === "rent" ? "Monthly rent:" : "Price:";
  priceParagraph.append(
    priceLabel,
    document.createTextNode(` ${formatPrice(property.price)}`)
  );

  content.append(badge, heading, locationParagraph, priceParagraph);

  if (property.parts.length > 0) {
    const partsParagraph = document.createElement("p");
    partsParagraph.textContent = property.parts.join(", ");
    content.append(partsParagraph);
  }

  card.append(image, content);
  return card;
}

function getPhotoUrl(photoInput) {
  if (photoInput.files.length > 0) {
    return URL.createObjectURL(photoInput.files[0]);
  }

  return "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80";
}

addPropertyForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const property = {
    name: addPropertyForm.elements["property-name"].value.trim(),
    location: addPropertyForm.elements.location.value.trim(),
    purpose: addPropertyForm.elements["listing-purpose"].value,
    price: Number(addPropertyForm.elements.price.value),
    propertyType: addPropertyForm.elements["property-type"].value,
    parts: addPropertyForm.elements["property-parts"].value
      .split("\n")
      .map((part) => part.trim())
      .filter(Boolean),
    photoUrl: getPhotoUrl(addPropertyForm.elements["property-photos"])
  };

  const card = makePropertyCard(property);
  propertyGrid.prepend(card);
  addPropertyForm.reset();

  document.querySelector("#property-list").scrollIntoView({
    behavior: "smooth"
  });
});


function applyHomepageSearch() {
  const params = new URLSearchParams(window.location.search);
  const searchLocation = params.get("location");
  const searchType =
    params.get("property-type") ?? params.get("type");
  const searchStatus = params.get("status");

  if (searchLocation !== null) {
    locationInput.value = searchLocation;
  }

  if (searchType !== null) {
    propertyTypeSelect.value = searchType === "all" ? "" : searchType;
  }

  if (searchStatus === "rent" || searchStatus === "sale") {
    purposeSelect.value = searchStatus === "rent" ? "rent" : "buy";
  } else if (searchStatus === "all") {
    purposeSelect.value = "all";
  }

  showRangeForSelectedPurpose();

  if (
    searchLocation !== null ||
    searchType !== null ||
    ["all", "rent", "sale"].includes(searchStatus)
  ) {
    filterPropertyCards();
  }
}

applyHomepageSearch();
