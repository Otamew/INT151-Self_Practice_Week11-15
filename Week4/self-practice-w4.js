async function changePlan() {
    const newPlanId = Number(dropdownEl.value);

    if (!newPlanId) {
        showDialog("Please select a plan first.");
        return;
    }

    const currentId = declaredPlan.planId ?? declaredPlan.plan_id;

    if (newPlanId === currentId) {
        showDialog("You already declared this plan.");
        return;
    }

    try {
        const res = await fetch(`${API_PREFIX}/v1/students/${studentId}/declared-plan`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${keycloak.token}`,
            },
            body: JSON.stringify({ planId: newPlanId }),
        });

        if (res.status === 200) {
            declaredPlan = await res.json();
            updateChangeButtonState();
            updateStatusDisplay();

            enableDeclareFeature(false);
            cancelBtn.style.display = "inline-block";
            changeBtn.style.display = "inline-block";

            showDialog("Declaration updated.");
            return;
        }

        if (res.status === 404) {
            declaredPlan = null;
            statusEl.textContent = "Declaration Status: Not Declared";
            dropdownEl.value = "";

            enableDeclareFeature(true);
            cancelBtn.style.display = "none";
            changeBtn.style.display = "none";
            declareBtn.style.display = "inline-block";
            declareBtn.disabled = true;
            showDialog(`No declared plan found for student with id=${studentId}.`);
            return;
        }

        if (res.status === 409) {
            showDialog("Cannot update the declared plan because it has been cancelled.")
            dropdownEl.value = "";
            return;
        }

        showDialog("There is a problem. Please try again later.");

    } catch (err) {
        console.error("Error changing plan:", err);
        showDialog("There is a problem. Please try again later.");
    }
}


function confirmCancelDeclaration() {

    if (!declaredPlan) {
        showDialog("No declared plan found.");
        return;
    }

    const planId = declaredPlan.planId || declaredPlan.plan_id;
    const planObj = plansMap[planId] || {};
    const planCode = planObj.planCode || planObj.plan_code || "";
    const planNameEng = planObj.nameEng || planObj.name_eng || planObj.plan_name_eng || "";
    const updatedAtRaw = declaredPlan.updatedAt || declaredPlan.updated_at || declaredPlan.updatedAt;
    const updatedAtFormatted = formatTimeWithTimezone(updatedAtRaw);

    const fullMessage =
        `You have declared ${planCode} - ${planNameEng} as your plan on ${updatedAtFormatted} (${currentTimezone}).` +
        ` Are you sure you want to cancel this declaration?`;
    dialogMsg.textContent = fullMessage;

    dialogCloseBtn.style.display = "none";

    // Show confirm buttons
    dialogConfirmBtn.style.display = "inline-block";
    dialogCancelBtn.style.display = "inline-block";

    dialogEl.showModal();
}


async function actuallyCancelPlan() {
    try {
        const res = await fetch(`${API_PREFIX}/v1/students/${studentId}/declared-plan`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${keycloak.token}` },
        });

        if (res.status === 204 || res.status === 200) {
            declaredPlan = null;

            statusEl.textContent = "Declaration Status: Not Declared";
            enableDeclareFeature(true);
            cancelBtn.style.display = "none";
            changeBtn.style.display = "none";
            dropdownEl.value = ""
            declareBtn.style.display = "inline-block";
            declareBtn.disabled = true;
            showDialog("Declaration cancelled.");
            return;
        }

        if (res.status === 404) {
            declaredPlan = null;
            statusEl.textContent = "Declaration Status: Not Declared";
            enableDeclareFeature(true);
            cancelBtn.style.display = "none";
            changeBtn.style.display = "none";
            declareBtn.style.display = "inline-block";
            declareBtn.disabled = true;
            showDialog(`No declared plan found for student with id=${studentId}.`);
            dropdownEl.value = "";
            return;
        }

        if (res.status === 409) {
            showDialog(`Cannot cancel the declared plan because it is already cancelled.`);
            dropdownEl.value = "";
            return;
        }

         if (res.status === 500) {
        showDialog("There is a problem. Please try again later.");
        await loadDeclarationStatus();
        return;
        }
        showDialog("There is a problem. Please try again later.");
    } catch (err) {
        console.error("Error cancelling plan:", err);
        showDialog("There is a problem. Please try again later.");
    }
}

function showDialog(msg) {
    dialogCloseBtn.style.display = "inline-block";
    dialogConfirmBtn.style.display = "none";
    dialogCancelBtn.style.display = "none";
    dialogMsg.textContent = msg;
    dialogEl.showModal();
}