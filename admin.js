import { db } from "./firebase-config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const inputFecha = document.getElementById("fechaAdmin");
const lista = document.getElementById("lista");

console.log("Admin.js cargado correctamente"); // Esto nos avisa que el archivo arrancó

window.onload = () => {
    const hoy = new Date().toISOString().split("T")[0];
    if(inputFecha) {
        inputFecha.value = hoy;
        cargarTurnos(hoy);
    }
};

if(inputFecha) {
    inputFecha.addEventListener("change", (e) => {
        cargarTurnos(e.target.value);
    });
}

async function cargarTurnos(fechaSeleccionada) {
    if(!lista) return;
    lista.innerHTML = "<p style='text-align:center;'>Conectando con la agenda...</p>";
    
    try {
        console.log("Buscando turnos para:", fechaSeleccionada);
        const q = query(collection(db, "turnos"), where("fecha", "==", fechaSeleccionada));
        const snap = await getDocs(q);
        
        let turnosOcupados = {};
        snap.forEach(doc => {
            turnosOcupados[doc.data().hora] = doc.data();
        });

        lista.innerHTML = ""; 

        for (let h = 10; h <= 18; h++) {
            let hora = h + ":00";
            let turno = turnosOcupados[hora];
            
            let card = document.createElement("div");
            card.className = "turno-card " + (turno ? "reservado" : "disponible");
            
            if (turno) {
                card.innerHTML = `
                    <div class="info" style="display:flex; align-items:center;">
                        <span class="hora-badge" style="background:#ff00aa; color:white; padding:5px; border-radius:5px; margin-right:10px;">${hora}</span>
                        <div style="display:flex; flex-direction:column; text-align:left;">
                            <strong>${turno.nombre}</strong>
                            <small>${turno.whatsapp}</small>
                        </div>
                    </div>
                    <a href="https://wa.me/549${turno.whatsapp.replace(/\D/g,'')}" target="_blank" style="background:#25d366; color:white; padding:5px 10px; border-radius:10px; text-decoration:none; font-size:12px;">WhatsApp</a>
                `;
            } else {
                card.innerHTML = `
                    <span class="hora-badge" style="opacity:0.5; margin-right:10px;">${hora}</span>
                    <span style="opacity:0.5;">Disponible</span>
                `;
            }
            lista.appendChild(card);
        }
    } catch (error) {
        console.error("ERROR DE FIREBASE:", error);
        lista.innerHTML = `<p style='color:red; text-align:center;'>Error: ${error.message}</p>`;
    }
}
