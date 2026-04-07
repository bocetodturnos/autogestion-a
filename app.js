import { db } from "./firebase-config.js";
import { collection, addDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let seleccionado = null;

// 1. CARGAR HORARIOS AL CAMBIAR LA FECHA
document.getElementById("fecha").addEventListener("change", async () => {
    const cont = document.getElementById("horarios");
    const fecha = document.getElementById("fecha").value;
    
    if (!fecha) return;
    
    cont.innerHTML = "<p style='grid-column: 1/4; font-size:12px;'>Cargando...</p>";

    try {
        // Consultar turnos ya reservados en Firebase
        const q = query(collection(db, "turnos"), where("fecha", "==", fecha));
        const snap = await getDocs(q);
        let ocupados = [];
        snap.forEach(d => ocupados.push(d.data().hora));

        cont.innerHTML = "";
        
        // Generar turnos de 10:00 a 18:00
        for (let h = 10; h <= 18; h++) {
            let hora = h + ":00";
            let div = document.createElement("div");
            div.className = "hora" + (ocupados.includes(hora) ? " ocupado" : "");
            div.innerText = hora;

            if (!ocupados.includes(hora)) {
                div.onclick = () => {
                    document.querySelectorAll(".hora").forEach(e => e.classList.remove("selected"));
                    div.classList.add("selected");
                    seleccionado = hora;
                };
            } else {
                div.innerText += " (X)";
            }
            cont.appendChild(div);
        }
    } catch (e) {
        console.error("Error al cargar:", e);
        cont.innerHTML = "<p style='grid-column: 1/4; color:red;'>Error de conexión</p>";
    }
});

// 2. LÓGICA DEL BOTÓN RESERVAR
document.getElementById("btnReservar").onclick = async () => {
    const nombre = document.getElementById("nombre").value.trim();
    const whatsapp = document.getElementById("whatsapp").value.trim();
    const fecha = document.getElementById("fecha").value;
    
    if (!nombre || !whatsapp || !fecha || !seleccionado) {
        alert("⚠️ Por favor, completá todos los campos y elegí un horario.");
        return;
    }

    try {
        // Guardar en la base de datos de Google (Firebase)
        await addDoc(collection(db, "turnos"), { 
            nombre, 
            whatsapp, 
            fecha, 
            hora: seleccionado,
            timestamp: new Date() 
        });

       // Preparar mensaje de WhatsApp
const texto = `Gracias ${nombre}, por reservar tu turno en Salón Kyty.\n\nTu turno es el ${fecha}\nHora: ${seleccionado}\n\nTe esperamos, ¡muchas gracias!`;
const mensajeEncoded = window.encodeURIComponent(texto);

       
        // Formatear número (asumiendo Argentina +54 9...)
        let numLimpio = whatsapp.replace(/\D/g, "");
        if (!numLimpio.startsWith("54")) numLimpio = "549" + numLimpio;

        alert("✅ ¡Turno Reservado con éxito!");
        
        // Redirigir a WhatsApp
        window.location.href = `https://wa.me/${numLimpio}?text=${mensajeEncoded}`;
        
    } catch (e) {
        console.error("Error al reservar:", e);
        alert("❌ Hubo un problema al guardar. Revisá las reglas de Firebase.");
    }
};

// 3. FUNCIÓN PARA EL PANEL DE ADMIN
window.irAdmin = () => {
    const clave = prompt("Clave de administrador:");
    if (clave === "1234") {
        window.location.href = "admin.html";
    } else if (clave !== null) {
        alert("❌ Clave incorrecta");
    }
};
