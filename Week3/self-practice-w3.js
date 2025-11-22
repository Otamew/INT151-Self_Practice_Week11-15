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

async function cancelDeclaredPlan() {
    const res = await fetch(`${API_PREFIX}/v1/students/${studentId}/declared-plan`, {
        method: "DELETE",
    });

    if (res.status === 200) {
        showDialog("Your declared plan has been cancelled.");
        await loadDeclarationStatus();
        return;
    }

    showDialog("Unable to cancel plan. Please try again later.");
}