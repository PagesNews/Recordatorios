const calendarioDiv = document.getElementById("calendario");

function parseFecha(fechaStr) {
    if (!fechaStr || fechaStr === "No detectada" || fechaStr === "Sin fecha") return new Date(9999, 11, 31);
    let parts = fechaStr.split("/");
    if (parts.length === 3) {
        return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    parts = fechaStr.split("-");
    if (parts.length === 3 && !isNaN(parts[0])) {
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return new Date(fechaStr);
}

// 📅 AGREGAR MANUAL
document.getElementById("guardar").onclick = () => {

    const fecha = document.getElementById("fecha").value;
    const nombre = document.getElementById("nombre").value;

    if (!fecha || !nombre) return;

    chrome.storage.local.get(["eventos"], (res) => {

        let eventos = res.eventos || [];

        eventos.push({ fecha, nombre, notas: "" });

        chrome.storage.local.set({ eventos }, mostrarEventos);

        // Limpiar inputs
        document.getElementById("fecha").value = "";
        document.getElementById("nombre").value = "";
    });
};

// 📅 MOSTRAR CALENDARIO
function mostrarEventos() {

    calendarioDiv.innerHTML = "";

    chrome.storage.local.get(["eventos"], (res) => {

        let eventos = res.eventos || [];

        // Ordenar por fecha
        eventos.sort((a, b) => parseFecha(a.fecha) - parseFecha(b.fecha));

        const hoy = new Date();

        eventos.forEach((e, i) => {

            const fechaDate = parseFecha(e.fecha);
            const diff = fechaDate - hoy;
            const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
            let color = days < 3 ? "#ff4444" : days <= 7 ? "#ffaa00" : "#00aa00";
            let status = days < 0 ? " (Pasado)" : days === 0 ? " (Hoy)" : ` (${days} días)`;

            const div = document.createElement("div");
            div.className = "tarea";

            div.style = `
                padding:10px;
                margin-top:6px;
                border-radius:8px;
                background:#1e293b;
                position:relative;
                cursor:pointer;
                color:${color};
            `;

            div.innerHTML = `
                <strong>${e.fecha}${status}</strong><br>
                ${e.nombre}
                ${e.notas ? `<br><small>${e.notas}</small>` : ""}
                <span class="notas-icon" data-i="${i}" title="Notas">✉️</span>
            `;

            // Evento para notas
            div.querySelector(".notas-icon").onclick = (event) => {
                event.stopPropagation();
                const nuevaNota = prompt("Editar notas (links, requerimientos, etc.):", "");
                if (nuevaNota !== null) {
                    e.notas = nuevaNota;
                    chrome.storage.local.set({ eventos }, mostrarEventos);
                }
            };

            // 🔥 CLICK DERECHO PARA ELIMINAR
            div.addEventListener("contextmenu", (event) => {
                event.preventDefault();

                const confirmar = confirm("¿Eliminar este evento?");
                if (confirmar) {
                    eliminarEvento(i);
                }
            });

            calendarioDiv.appendChild(div);
        });

    });
}

// ❌ ELIMINAR EVENTO
function eliminarEvento(index) {

    chrome.storage.local.get(["eventos"], (res) => {

        let eventos = res.eventos || [];
        eventos.splice(index, 1);

        chrome.storage.local.set({ eventos }, mostrarEventos);
    });
}

// INIT
mostrarEventos();