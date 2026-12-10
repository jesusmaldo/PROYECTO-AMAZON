//navegacion

// inicio de sesion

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

// regresar

function volver() {

    document.getElementById("opciones").classList.remove("oculto");

    document.getElementById("formulario").classList.add("oculto");

}


// ingresar

function entrarAlEstudio() {

    document.getElementById("interfazLogin").hidden = true;

    document.getElementById("interfazEstudio").hidden = false;

}

// cerrar sesion

function cerrarSesion() {

    detenerSecuencia();

    document.getElementById("interfazEstudio").hidden = true;

    document.getElementById("interfazLogin").hidden = false;

    volver();

}

// aqui se conecta la base de datos para ceptar y validar clientes, po ahora...

document.getElementById("formMusica").addEventListener("submit", function(event) {

    event.preventDefault();

    // pruebas---esto cambiara
    // no son cuentas reales

    entrarAlEstudio();

});

// cerrar sesion

document.getElementById("cerrarSesionBtn").addEventListener("click", cerrarSesion);
