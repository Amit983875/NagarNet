// Navigation Logic
const btnReport = document.getElementById('btn-report');
const btnDashboard = document.getElementById('btn-dashboard');
const sectionReport = document.getElementById('report-section');
const sectionDashboard = document.getElementById('dashboard-section');

btnReport.addEventListener('click', () => {
    btnReport.classList.add('active');
    btnDashboard.classList.remove('active');
    sectionReport.classList.add('active-section');
    sectionDashboard.classList.remove('active-section');
});

btnDashboard.addEventListener('click', () => {
    btnDashboard.classList.add('active');
    btnReport.classList.remove('active');
    sectionDashboard.classList.add('active-section');
    sectionReport.classList.remove('active-section');
    renderDashboard();
});

// GPS Simulation
document.getElementById('get-location-btn').addEventListener('click', () => {
    const coordsInput = document.getElementById('gps-coords');
    coordsInput.value = "Fetching...";
    // Simulating HTML5 Geolocation delay
    setTimeout(() => {
        // Generating realistic coordinates near UP/Bareilly area
        const lat = (28.3670 + Math.random() * 0.1).toFixed(4);
        const lng = (79.4304 + Math.random() * 0.1).toFixed(4);
        coordsInput.value = `${lat}, ${lng}`;
    }, 800);
});

// Mock Database (Simulating existing data with different dates for SLA testing)
let complaints = [
    {
        id: "TKT-1045",
        type: "Broken Road",
        location: "Civil Lines, Bareilly",
        coords: "28.3671, 79.4300",
        timestamp: new Date(Date.now() - (72 * 60 * 60 * 1000)), // 3 days ago
        status: "Pending" // Will be caught by SLA
    },
    {
        id: "TKT-1046",
        type: "Garbage Dump",
        location: "Station Road, Pratapgarh",
        coords: "25.9123, 81.9876",
        timestamp: new Date(Date.now() - (12 * 60 * 60 * 1000)), // 12 hours ago
        status: "Pending"
    },
    {
        id: "TKT-1042",
        type: "Open Drain",
        location: "Market Area, Bareilly",
        coords: "28.3710, 79.4250",
        timestamp: new Date(Date.now() - (120 * 60 * 60 * 1000)), // 5 days ago
        status: "Resolved"
    }
];

// Form Submission
document.getElementById('issue-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const type = document.getElementById('issue-type').value;
    const coords = document.getElementById('gps-coords').value;
    const landmark = document.getElementById('landmark').value;
    const photo = document.getElementById('photo-upload').files[0];

    if(!coords || coords === "Fetching...") {
        alert("Please fetch GPS location before submitting.");
        return;
    }

    const newTicket = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        type: type,
        location: landmark,
        coords: coords,
        timestamp: new Date(),
        status: "Pending"
    };

    complaints.unshift(newTicket); // Add to top of list
    alert(`Success! Ticket ${newTicket.id} logged successfully.`);
    e.target.reset();
    btnDashboard.click(); // Switch to dashboard
});

// SLA Engine & Dashboard Rendering
function renderDashboard() {
    const grid = document.getElementById('issue-grid');
    grid.innerHTML = '';

    const currentTime = new Date();

    complaints.forEach(issue => {
        // --- SLA RULE-BASED LOGIC ---
        // If status is Pending and it's been more than 48 hours, automatically escalate
        const hoursPassed = (currentTime - issue.timestamp) / (1000 * 60 * 60);
        let displayStatus = issue.status;
        let cardClass = issue.status.toLowerCase();

        if (displayStatus === "Pending" && hoursPassed > 48) {
            displayStatus = "Escalated to SDM/Nagar Ayukt";
            cardClass = "escalated";
        }

        // Format Date
        const dateStr = issue.timestamp.toLocaleDateString() + ' ' + issue.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        // Create HTML Card
        const cardHtml = `
            <div class="issue-card ${cardClass}">
                <div class="issue-header">
                    <span class="issue-type">${issue.type}</span>
                    <span class="status-badge ${cardClass}">${displayStatus.split(' ')[0]}</span>
                </div>
                <div class="issue-details">
                    <p><strong>Ticket ID:</strong> ${issue.id}</p>
                    <p><strong>Location:</strong> ${issue.location} (${issue.coords})</p>
                    <p><strong>Reported:</strong> ${dateStr}</p>
                    ${cardClass === 'escalated' ? `<p style="color:var(--danger); font-size:0.8rem; margin-top:10px;">⚠️ SLA Breached (48h). Auto-escalated to higher authority.</p>` : ''}
                </div>
            </div>
        `;
        grid.innerHTML += cardHtml;
    });
}

// Initial render
renderDashboard();