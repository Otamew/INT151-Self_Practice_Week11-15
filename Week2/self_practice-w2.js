const API_PREFIX = "/intproj25/pl2/itb-ecors/api";
let dropdownEl, dialogEl, dialogMsg;
document.addEventListener("DOMContentLoaded", async () => {
    dialogEl = document.getElementById("dialog");
    dialogMsg = document.getElementById("dialogMsg");
    dropdownEl = document.getElementById("planDropdown");
});
function showDialog(msg) {
    dialogMsg.textContent = msg;
    dialogEl.showModal();
}

async function declarePlan() {
    const planId = Number(dropdownEl.value);

    if (!Number.isInteger(planId) || planId <= 0) {
        showDialog("Invalid plan selected.");
        return;
    }
    const res = await fetch(`${API_PREFIX}/v1/students/${studentId}/declared-plan`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${keycloak.token}`,
        },
        body: JSON.stringify({ planId }),
    });

    if (res.status === 201) {
        const newRecord = await res.json();
        declaredPlan = newRecord;
        updateStatusDisplay();

        enableDeclareFeature(false);
        cancelBtn.style.display = "inline-block";
        return;
    }

    if (res.status === 409) {
        showDialog("You may have declared study plan already. Please check again.");
        await loadDeclarationStatus();
        return;
    }

    showDialog("There is a problem. Please try again later.");
}