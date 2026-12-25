// Demo newsletter feedback (no data is sent to a server).
document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = event.target.querySelector("input");

  if (!email.value.trim()) {
    document.getElementById("newsletterMessage").textContent = "Please enter your email.";
    return;
  }

  document.getElementById("newsletterMessage").textContent = "Thanks for subscribing! Stay tuned for updates.";
  event.target.reset();
});
const heroBg = document.querySelector(".hero-bg");

window.addEventListener("scroll", function() {

    if (!heroBg) return;

    let scroll = window.scrollY;

    heroBg.style.transform =
        `translateY(${scroll * 0.25}px)`;

});
// Property Search
const propertySearch = document.getElementById("propertySearch");

if (propertySearch) {
    propertySearch.addEventListener("submit", function(event) {
        event.preventDefault();

        const location = document.getElementById("locationInput").value.trim();
        const type = document.getElementById("typeInput").value;
        const status = document.getElementById("statusInput").value;

        const params = new URLSearchParams({
            location: location,
            "property-type": type === "all" ? "" : type,
            status: status
        });

        window.location.href = "css/properties.html?" + params.toString();
    });
}