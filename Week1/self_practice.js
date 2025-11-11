const API="http://localhost:8000";

document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.querySelector('.ecors-dialog');
    const body = document.getElementById("study-body");
    const table = document.getElementById("table");

    fetch (`${API}/study-plans`)
        .then((res) => {
            if (!res.ok) throw new Error("Backend error");
            return res.json();
        })
        .then((data) => {
            dialog.close();

            if (data.length === 0){
                const pElem = document.createElement("p");
                pElem.textContent = "No data available";
                body.appendChild(pElem)
                return;
            }
            data.forEach((s) => {
                const row = document.createElement("tr");
                row.classList.add('ecors-row');
                row.innerHTML = `
            <td class="ecors-id">${s.id}</td>
            <td class="ecors-planCode">${s.study_code}</td>
            <td class="ecors-nameEng">${s.name_eng}</td>
            <td class="ecors-nameTh">${s.name_th}</td>
            `;
                tbody.appendChild(row);
            });
        })
        .catch(() => {
            dialog.showModal();
        });
});
