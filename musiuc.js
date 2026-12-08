
function mostrarFormulario(tipo) {

    const opciones = document.getElementById("opciones");
    const formulario = document.getElementById("formulario");
    const titulo = document.getElementById("tituloFormulario");

    opciones.classList.add("oculto");
    formulario.classList.remove("oculto");

    if (tipo === "login") {
        titulo.textContent = "LOG IN";
    } else {
        titulo.textContent = "SIGN UP";
    }
}

function volver() {
    document.getElementById("opciones").classList.remove("oculto");
    document.getElementById("formulario").classList.add("oculto");
}

document.getElementById("formMusica").addEventListener("submit", function(event) {
    event.preventDefault();

    alert("¡Formulario enviado correctamente! Próximamente podrás acceder a MUSICLONE.");
});
