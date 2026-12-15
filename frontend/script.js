const API_BASE_URL = "https://zany-xylophone-vpwggj57xqgxfwqq4-5000.app.github.dev/";
async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    if (username === "" || password === "") {
        message.innerHTML = "Please enter email/phone and password.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email_or_phone: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed.");
        }

        localStorage.setItem("authToken", data.token);
        localStorage.setItem("currentUser", JSON.stringify(data.user));

        message.innerHTML = "Login successful!";
        message.style.color = "green";

        if (data.user.role === "ADMIN") {
            window.location.href = "admin-dashboard.html";
        } else if (data.user.role === "OPERATOR") {
            window.location.href = "operator-dashboard.html";
        } else {
            window.location.href = "dashboard.html";
        }

    } catch (error) {
        message.innerHTML = error.message || "Unable to connect to the server.";
        message.style.color = "red";
    }
}

async function submitRequest() {
    const quantity = document.getElementById("quantity").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;
    const address = document.getElementById("address").value.trim();
    const priority = document.getElementById("priority").value;
    const reason = document.getElementById("reason").value.trim();
    const message = document.getElementById("request-message");

    const token = localStorage.getItem("authToken");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    if (!quantity || !date || !time || !address || !priority || !reason) {
        message.textContent = "Please fill in all the details.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/tankers/requests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                quantity_litres: Number(quantity),
                requested_date: date,
                preferred_time: time,
                delivery_address: address,
                priority: priority,
                reason: reason
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to submit tanker request.");
        }

        message.textContent =
            `Request submitted successfully! Request ID: ${data.request_id}`;

        message.style.color = "green";

    } catch (error) {
        message.textContent = error.message || "Unable to connect to the server.";
        message.style.color = "red";
    }
}
async function loadTrackingPage() {
    const token = localStorage.getItem("authToken");
    const message = document.getElementById("tracking-details");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        const headers = {
            "Authorization": `Bearer ${token}`
        };

        const [requestResponse, scheduleResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/api/tankers/requests`, { headers }),
            fetch(`${API_BASE_URL}/api/schedules`, { headers })
        ]);

        const requests = await requestResponse.json();
        const schedules = await scheduleResponse.json();

        if (!requestResponse.ok) {
            throw new Error(requests.error || "Unable to load requests.");
        }

        if (!scheduleResponse.ok) {
            throw new Error(schedules.error || "Unable to load schedules.");
        }

        if (requests.length === 0) {
            document.getElementById("tracking-status").textContent =
                "No requests found";

            message.textContent = "You have not submitted a tanker request yet.";
            return;
        }

        // Get the latest request
        const request = [...requests].sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        )[0];

        // Find the schedule belonging to this request
        const schedule = schedules.find(
            item => String(item.request_id) === String(request.request_id)
        );

        // Scheduled status takes priority when a schedule exists
        const status = schedule ? schedule.status : request.status;

        document.getElementById("tracking-status").textContent = status;

        message.textContent =
            `Request ID: ${request.request_id}\n` +
            `Quantity: ${request.quantity_litres} Litres\n` +
            `Date: ${request.requested_date}\n` +
            `Time: ${request.preferred_time}\n` +
            `Address: ${request.delivery_address}\n` +
            `Priority: ${request.priority}`;

        // Update tracking progress
        const steps = [
    "PENDING",
    "APPROVED",
    "WAITING_FOR_ASSIGNMENT",
    "SCHEDULED",
    "ASSIGNED",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
];

        const currentIndex = steps.indexOf(status);

        const stepElements = document
            .getElementById("tracking-steps")
            .getElementsByTagName("p");

        for (let i = 0; i < steps.length; i++) {
            if (status === "REJECTED" || status === "CANCELLED") {
                stepElements[i].textContent = "○ " +
                    steps[i].replaceAll("_", " ");
                stepElements[i].style.fontWeight = "normal";
            } else if (i <= currentIndex) {
                stepElements[i].textContent = "✓ " +
                    steps[i].replaceAll("_", " ");
                stepElements[i].style.fontWeight = "bold";
            } else {
                stepElements[i].textContent = "○ " +
                    steps[i].replaceAll("_", " ");
                stepElements[i].style.fontWeight = "normal";
            }
        }

        if (status === "REJECTED" || status === "CANCELLED") {
            message.textContent += `\nCurrent result: ${status}`;
        }

    } catch (error) {
        document.getElementById("tracking-status").textContent =
            "Unable to load";

        message.textContent = error.message;
    }
}


    async function register() {
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;
    const message = document.getElementById("register-message");

    if (!name || !phone || !address || !password || !confirmPassword) {
        message.innerHTML = "Please fill in all the details.";
        message.style.color = "red";
        return;
    }

    if (password !== confirmPassword) {
        message.innerHTML = "Passwords do not match.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                phone: phone,
                email: email,
                address: address,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Registration failed.");
        }

        message.innerHTML = "Registration successful! You can now log in.";
        message.style.color = "green";

    } catch (error) {
        message.innerHTML = error.message || "Unable to connect to the server.";
        message.style.color = "red";
    }
}


async function loadDashboard() {
    const token = localStorage.getItem("authToken");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    // Load current borewell reading
    try {
        const waterResponse = await fetch(
            `${API_BASE_URL}/api/borewell/current`
        );

        const waterData = await waterResponse.json();

        if (!waterResponse.ok) {
            throw new Error(waterData.message || "Unable to load water level.");
        }

        document.getElementById("water-level").textContent =
            waterData.level_percent + "%";

        document.getElementById("water-status").textContent =
            waterData.status;

        document.getElementById("water-level-fill").style.width =
            waterData.level_percent + "%";

        document.getElementById("last-updated").textContent =
            waterData.recorded_at || "Available";

    } catch (error) {
        document.getElementById("water-level").textContent = "Unavailable";
        document.getElementById("water-status").textContent = error.message;
    }

    // Load resident's tanker requests
    try {
        const requestResponse = await fetch(
            `${API_BASE_URL}/api/tankers/requests`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const requests = await requestResponse.json();

        if (!requestResponse.ok) {
            throw new Error(requests.error || "Unable to load requests.");
        }

        const tankerStatus = document.getElementById("tanker-status");

        if (requests.length === 0) {
            tankerStatus.textContent = "No tanker booked yet.";
        } else {
            const latest = requests[0];

            tankerStatus.textContent =
                `Request ID: ${latest.request_id} | ` +
                `Quantity: ${latest.quantity_litres} Litres | ` +
                `Date: ${latest.requested_date} | ` +
                `Status: ${latest.status}`;
        }

    } catch (error) {
        document.getElementById("tanker-status").textContent =
            error.message;
    }
}

if (document.getElementById("tanker-status")) {
    loadDashboard();
}
async function loadWaterLevelPage() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/borewell/current`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to load water level.");
        }

        document.getElementById("water-level").textContent =
            data.level_percent + "%";

        document.getElementById("water-status").textContent =
            data.status;

        document.getElementById("water-level-fill").style.width =
            data.level_percent + "%";

        document.getElementById("water-last-updated").textContent =
            data.recorded_at || "Not available";

    } catch (error) {
        document.getElementById("water-level").textContent = "Unavailable";
        document.getElementById("water-status").textContent = error.message;
        document.getElementById("water-last-updated").textContent =
            "Not available";
    }
}
if (document.getElementById("water-last-updated")) {
    loadWaterLevelPage();
}
if (document.getElementById("tracking-status")) {
    loadTrackingPage();
}

async function loadHistoryPage() {
    const token = localStorage.getItem("authToken");
    const historyList = document.getElementById("history-list");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/tankers/requests`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const requests = await response.json();

        if (!response.ok) {
            throw new Error(requests.error || "Unable to load request history.");
        }

        if (requests.length === 0) {
            historyList.textContent = "No previous requests found.";
            return;
        }

        historyList.innerHTML = "";

        requests.forEach(request => {
            const box = document.createElement("div");
            box.className = "dashboard-box";

            const details = [
                `Request ID: ${request.request_id}`,
                `Quantity: ${request.quantity_litres} Litres`,
                `Date: ${request.requested_date}`,
                `Time: ${request.preferred_time}`,
                `Address: ${request.delivery_address}`,
                `Priority: ${request.priority}`,
                `Status: ${request.status}`
            ];

            details.forEach(detail => {
                const paragraph = document.createElement("p");
                paragraph.textContent = detail;
                box.appendChild(paragraph);
            });

            historyList.appendChild(box);
        });

    } catch (error) {
        historyList.textContent = error.message;
    }
}


async function loadAdminRequests() {
    const token = localStorage.getItem("authToken");
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const container = document.getElementById("admin-request-list");

    if (!token || !currentUser || currentUser.role !== "ADMIN") {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/tankers/requests`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const requests = await response.json();

        if (!response.ok) {
            throw new Error(requests.error || "Unable to load requests.");
        }

        container.innerHTML = "";

        if (requests.length === 0) {
            container.textContent = "No tanker requests found.";
            return;
        }

        requests.forEach(request => {
            const box = document.createElement("div");
            box.className = "dashboard-box";

            const details = [
                `Request ID: ${request.request_id}`,
                `Resident: ${request.resident_name}`,
                `Contact: ${request.resident_phone}`,
                `Quantity: ${request.quantity_litres} Litres`,
                `Date: ${request.requested_date}`,
                `Time: ${request.preferred_time}`,
                `Address: ${request.delivery_address}`,
                `Priority: ${request.priority}`,
                `Reason: ${request.reason}`,
                `Status: ${request.status}`
            ];

            details.forEach(detail => {
                const p = document.createElement("p");
                p.textContent = detail;
                box.appendChild(p);
            });

            if (request.status === "PENDING") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";
                approveButton.onclick = () =>
                    updateRequestStatus(request.request_id, "APPROVED");

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.onclick = () =>
                    updateRequestStatus(request.request_id, "REJECTED");

                box.appendChild(approveButton);
                box.appendChild(rejectButton);
            }

            container.appendChild(box);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


async function updateRequestStatus(requestId, status) {
    const token = localStorage.getItem("authToken");

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/tankers/requests/${requestId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status: status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to update request.");
        }

        loadAdminRequests();

    } catch (error) {
        alert(error.message);
    }
}
if (document.getElementById("admin-request-list")) {
    loadAdminRequests();
}


async function loadAdminTankers() {
    const token = localStorage.getItem("authToken");
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const container = document.getElementById("admin-tanker-list");

    if (!token || !currentUser || currentUser.role !== "ADMIN") {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/tankers`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const tankers = await response.json();

        if (!response.ok) {
            throw new Error(tankers.error || "Unable to load tankers.");
        }

        container.innerHTML = "";

        if (tankers.length === 0) {
            container.textContent = "No tankers registered yet.";
            return;
        }

        tankers.forEach(tanker => {
            const p = document.createElement("p");
            p.textContent =
                `Vehicle: ${tanker.vehicle_no} | Capacity: ${tanker.capacity_litres} Litres`;
            container.appendChild(p);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


async function addTanker() {
    const vehicleNo = document.getElementById("vehicle-no").value.trim();
    const capacity = document.getElementById("capacity").value;
    const message = document.getElementById("tanker-message");
    const token = localStorage.getItem("authToken");

    if (!vehicleNo || !capacity || Number(capacity) <= 0) {
        message.textContent = "Enter a valid vehicle number and capacity.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/tankers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                vehicle_no: vehicleNo,
                capacity_litres: Number(capacity)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to add tanker.");
        }

        message.textContent = "Tanker added successfully!";
        message.style.color = "green";

        document.getElementById("vehicle-no").value = "";
        document.getElementById("capacity").value = "";

        loadAdminTankers();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}
if (document.getElementById("admin-tanker-list")) {
    loadAdminTankers();
}


async function loadAdminSchedulePage() {
    const token = localStorage.getItem("authToken");
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

    if (!token || !currentUser || currentUser.role !== "ADMIN") {
        window.location.href = "index.html";
        return;
    }

    try {
        const headers = {
            "Authorization": `Bearer ${token}`
        };

        const [requestResponse, tankerResponse, scheduleResponse] =
            await Promise.all([
                fetch(`${API_BASE_URL}/api/tankers/requests`, { headers }),
                fetch(`${API_BASE_URL}/api/tankers`, { headers }),
                fetch(`${API_BASE_URL}/api/schedules`, { headers })
            ]);

        const requests = await requestResponse.json();
        const tankers = await tankerResponse.json();
        const schedules = await scheduleResponse.json();

        if (!requestResponse.ok) {
            throw new Error(requests.error || "Unable to load requests.");
        }

        if (!tankerResponse.ok) {
            throw new Error(tankers.error || "Unable to load tankers.");
        }

        if (!scheduleResponse.ok) {
            throw new Error(schedules.error || "Unable to load schedules.");
        }

        const requestSelect = document.getElementById("schedule-request");
        const tankerSelect = document.getElementById("schedule-tanker");

        requestSelect.innerHTML = '<option value="">Select request</option>';
        tankerSelect.innerHTML = '<option value="">Select tanker</option>';

        const scheduledRequestIds = schedules.map(
            schedule => String(schedule.request_id)
        );

        const approvedRequests = requests.filter(request =>
    (request.status === "APPROVED" ||
     request.status === "WAITING_FOR_ASSIGNMENT") &&
    !scheduledRequestIds.includes(String(request.request_id))
);

        approvedRequests.forEach(request => {
            const option = document.createElement("option");
            option.value = request.request_id;
            option.textContent =
                `Request #${request.request_id} - ${request.quantity_litres} Litres`;
            requestSelect.appendChild(option);
        });

        tankers.forEach(tanker => {
            const option = document.createElement("option");
            option.value = tanker.tanker_id;
            option.textContent =
                `${tanker.vehicle_no} - ${tanker.capacity_litres} Litres`;
            tankerSelect.appendChild(option);
        });

        const scheduleList = document.getElementById("admin-schedule-list");
        scheduleList.innerHTML = "";

        if (schedules.length === 0) {
            scheduleList.textContent = "No schedules created yet.";
        } else {
            schedules.forEach(schedule => {
                const p = document.createElement("p");
                p.textContent =
                    `Schedule #${schedule.schedule_id} | ` +
                    `Request #${schedule.request_id} | ` +
                    `Tanker #${schedule.tanker_id} | ` +
                    `Date: ${schedule.scheduled_date} | ` +
                    `Status: ${schedule.status}`;

                scheduleList.appendChild(p);
            });
        }

    } catch (error) {
        document.getElementById("schedule-message").textContent =
            error.message;
    }
}


async function createSchedule() {
    const requestId = document.getElementById("schedule-request").value;
    const tankerId = document.getElementById("schedule-tanker").value;
    const date = document.getElementById("schedule-date").value;
    const startTime = document.getElementById("start-time").value;
    const endTime = document.getElementById("end-time").value;
    const message = document.getElementById("schedule-message");

    const token = localStorage.getItem("authToken");

    if (!requestId || !tankerId || !date || !startTime || !endTime) {
        message.textContent = "Please fill in all scheduling details.";
        message.style.color = "red";
        return;
    }

    if (endTime <= startTime) {
        message.textContent = "End time must be after start time.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/schedules`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                request_id: Number(requestId),
                tanker_id: Number(tankerId),
                scheduled_date: date,
                start_time: startTime,
                end_time: endTime
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to create schedule.");
        }

        message.textContent = "Delivery scheduled successfully!";
        message.style.color = "green";

        loadAdminSchedulePage();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}

if (document.getElementById("admin-schedule-list")) {
    loadAdminSchedulePage();
}


async function loadAdminReports() {
    const token = localStorage.getItem("authToken");
    const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const summaryContainer = document.getElementById("report-summary");
    const waterContainer = document.getElementById("water-report-list");

    if (!token || !currentUser || currentUser.role !== "ADMIN") {
        window.location.href = "index.html";
        return;
    }

    const headers = {
        "Authorization": `Bearer ${token}`
    };

    try {
        const [summaryResponse, waterResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/api/reports/summary`, { headers }),
            fetch(`${API_BASE_URL}/api/reports/water-levels`, { headers })
        ]);

        const summary = await summaryResponse.json();
        const waterLevels = await waterResponse.json();

        if (!summaryResponse.ok) {
            throw new Error(summary.error || "Unable to load request summary.");
        }

        if (!waterResponse.ok) {
            throw new Error(waterLevels.error || "Unable to load water reports.");
        }

        // Display summary
        summaryContainer.innerHTML = "";

        const summaryDetails = [
            `Date: ${summary.today}`,
            `Today's Requests: ${summary.today_requests}`,
            `Completed Deliveries Today: ${summary.today_completed_deliveries}`
        ];

        summaryDetails.forEach(detail => {
            const p = document.createElement("p");
            p.textContent = detail;
            summaryContainer.appendChild(p);
        });

        // Display request counts by status
        const heading = document.createElement("h3");
        heading.textContent = "Requests by Status";
        summaryContainer.appendChild(heading);

        Object.entries(summary.requests_by_status || {}).forEach(([key, value]) => {
            const p = document.createElement("p");
            p.textContent = `${key.replaceAll("_", " ").toUpperCase()}: ${value}`;
            summaryContainer.appendChild(p);
        });

        // Display latest borewell reading
        const latest = summary.latest_borewell;

        const borewellHeading = document.createElement("h3");
        borewellHeading.textContent = "Latest Borewell Reading";
        summaryContainer.appendChild(borewellHeading);

        const latestText = document.createElement("p");
        latestText.textContent = latest
            ? `Level: ${latest.level_percent}% | Status: ${latest.status} | Recorded: ${latest.recorded_at}`
            : "No borewell reading available.";

        summaryContainer.appendChild(latestText);

        // Display water-level history
        waterContainer.innerHTML = "";

        if (waterLevels.length === 0) {
            waterContainer.textContent = "No water-level records found.";
            return;
        }

        waterLevels.forEach(reading => {
            const p = document.createElement("p");
            p.textContent =
                `Level: ${reading.level_percent}% | ` +
                `Status: ${reading.status} | ` +
                `Recorded: ${reading.recorded_at}`;

            waterContainer.appendChild(p);
        });

    } catch (error) {
        summaryContainer.textContent = error.message;
        waterContainer.textContent = error.message;
    }
}
if (document.getElementById("report-summary")) {
    loadAdminReports();
}

async function loadOperatorDashboard() {
    const token = localStorage.getItem("authToken");
    const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const container = document.getElementById("operator-schedule-list");

    if (!token || !currentUser || currentUser.role !== "OPERATOR") {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/schedules`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const schedules = await response.json();

        if (!response.ok) {
            throw new Error(schedules.error || "Unable to load deliveries.");
        }

        container.innerHTML = "";

        if (schedules.length === 0) {
            container.textContent = "No deliveries assigned to you yet.";
            return;
        }

        schedules.forEach(schedule => {
            const box = document.createElement("div");
            box.className = "dashboard-box";

            const details = [
                `Schedule ID: ${schedule.schedule_id}`,
                `Request ID: ${schedule.request_id}`,
                `Tanker ID: ${schedule.tanker_id}`,
                `Delivery Date: ${schedule.scheduled_date}`,
                `Start Time: ${schedule.start_time}`,
                `End Time: ${schedule.end_time}`,
                `Current Status: ${schedule.status}`
            ];

            details.forEach(detail => {
                const p = document.createElement("p");
                p.textContent = detail;
                box.appendChild(p);
            });

            const label = document.createElement("label");
            label.textContent = "Update Delivery Status";
            box.appendChild(label);

            const select = document.createElement("select");

            const statuses = [
                "SCHEDULED",
                "ASSIGNED",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
                "CANCELLED"
            ];

            statuses.forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status.replaceAll("_", " ");
                select.appendChild(option);
            });

            select.value = schedule.status;
            box.appendChild(select);

            const button = document.createElement("button");
            button.textContent = "Update Status";

            button.onclick = () => {
                updateDeliveryStatus(schedule.schedule_id, select.value);
            };

            box.appendChild(button);
            container.appendChild(box);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


async function updateDeliveryStatus(scheduleId, status) {
    const token = localStorage.getItem("authToken");

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/schedules/${scheduleId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status: status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to update delivery status.");
        }

        loadOperatorDashboard();

    } catch (error) {
        alert(error.message);
    }
}
if (document.getElementById("operator-schedule-list")) {
    loadOperatorDashboard();
}