const accidentList = document.getElementById("accidentList");
const totalAlerts = document.getElementById("totalAlerts");
const emergencyAlerts = document.getElementById("emergencyAlerts");
const resolvedCases = document.getElementById("resolvedCases");
const accidentForm = document.getElementById("accidentForm");
const demoBtn = document.getElementById("demoBtn");
const refreshBtn = document.getElementById("refreshBtn");

async function fetchAccidents() {
  try {
    const response = await fetch("/api/accidents");
    const data = await response.json();

    renderStats(data);
    renderAccidents(data);
  } catch (error) {
    accidentList.innerHTML = `<p class="empty-text">Failed to load accident alerts.</p>`;
  }
}

function renderStats(data) {
  totalAlerts.textContent = data.length;
  emergencyAlerts.textContent = data.filter(item => !item.resolved).length;
  resolvedCases.textContent = data.filter(item => item.resolved).length;
}

function renderAccidents(data) {
  if (!data.length) {
    accidentList.innerHTML = `<p class="empty-text">No accident alerts yet.</p>`;
    return;
  }

  accidentList.innerHTML = data.map(item => {
    const badgeClass = item.resolved ? "resolved" : "emergency";
    const cardClass = item.resolved ? "alert-card resolved" : "alert-card";
    const statusLabel = item.resolved ? "Resolved" : "Emergency";

    return `
      <div class="${cardClass}">
        <div class="alert-title-row">
          <h3>${item.helmetId} - ${item.riderName}</h3>
          <span class="badge ${badgeClass}">${statusLabel}</span>
        </div>

        <div class="alert-details">
          <div><strong>Impact Value:</strong> ${item.impactValue}</div>
          <div><strong>Location:</strong> ${item.locationName}</div>
          <div><strong>Coordinates:</strong> ${item.latitude}, ${item.longitude}</div>
          <div><strong>Emergency Sent:</strong> ${item.emergencySent ? "Yes" : "No"}</div>
          <div><strong>Time:</strong> ${new Date(item.timestamp).toLocaleString()}</div>
        </div>

        <div class="alert-actions">
          ${!item.resolved ? `<button class="resolve-btn" onclick="resolveAccident(${item.id})">Mark Resolved</button>` : ""}
          <button class="delete-btn" onclick="deleteAccident(${item.id})">Delete</button>
        </div>
      </div>
    `;
  }).join("");
}

accidentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    helmetId: document.getElementById("helmetId").value,
    riderName: document.getElementById("riderName").value,
    impactValue: document.getElementById("impactValue").value,
    locationName: document.getElementById("locationName").value,
    latitude: document.getElementById("latitude").value,
    longitude: document.getElementById("longitude").value,
    status: "Emergency",
    emergencySent: true,
    timestamp: new Date().toISOString()
  };

  try {
    await fetch("/api/accidents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    accidentForm.reset();
    document.getElementById("helmetId").value = "Helmet-01";
    document.getElementById("riderName").value = "Demo Rider";
    document.getElementById("impactValue").value = "18.5";
    document.getElementById("locationName").value = "Trichy, Tamil Nadu";
    document.getElementById("latitude").value = "10.7905";
    document.getElementById("longitude").value = "78.7047";

    fetchAccidents();
  } catch (error) {
    alert("Failed to send accident alert");
  }
});

demoBtn.addEventListener("click", async () => {
  const demoPayload = {
    helmetId: "Helmet-02",
    riderName: "Arun Kumar",
    impactValue: 22.4,
    locationName: "Chennai, Tamil Nadu",
    latitude: 13.0827,
    longitude: 80.2707,
    status: "Emergency",
    emergencySent: true,
    timestamp: new Date().toISOString()
  };

  try {
    await fetch("/api/accidents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(demoPayload)
    });

    fetchAccidents();
  } catch (error) {
    alert("Failed to add demo data");
  }
});

async function resolveAccident(id) {
  try {
    await fetch(`/api/accidents/${id}/resolve`, {
      method: "PATCH"
    });
    fetchAccidents();
  } catch (error) {
    alert("Failed to resolve accident");
  }
}

async function deleteAccident(id) {
  try {
    await fetch(`/api/accidents/${id}`, {
      method: "DELETE"
    });
    fetchAccidents();
  } catch (error) {
    alert("Failed to delete accident");
  }
}

refreshBtn.addEventListener("click", fetchAccidents);

fetchAccidents();
setInterval(fetchAccidents, 5000);