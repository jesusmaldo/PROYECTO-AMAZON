const formulario=document.getElementById("formulario");
const lista=document.getElementById("lista-comentarios");
const campo=document.getElementById("comentario");

//mostrar comentarios
async function cargarComentarios(){
    const respuesta=await fetch("/comentarios");
    const comentarios=await respuesta.json();

    lista.replaceChildren();

    comentarios.forEach(item=>{
        const div=document.createElement("div");
        div.className="comentario";

        const texto=document.createElement("p");
        texto.textContent=item.texto;

        div.appendChild(texto);
        lista.appendChild(div);
    });
}
 
//publicar comentario
formulario.addEventListener("submit",async(e)=>{
    e.preventDefault();

    const comentario=campo.value.trim();

    if(!comentario) return;

    const respuesta=await fetch("/comentario",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({texto:comentario})
    });

    if(respuesta.ok){
        campo.value="";
        cargarComentarios();
    }else{
        alert("no se puclico XD");
    }
});

//cargar comentario al abrir la pagina
cargarComentarios();