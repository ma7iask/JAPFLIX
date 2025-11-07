let datosPeliculas = [];

// Cargar datos de las películas al iniciar la página
async function cargarDatosPeliculas() {
    try {
        const respuesta = await fetch('https://japceibal.github.io/japflix_api/movies-data.json');
        datosPeliculas = await respuesta.json();
    } catch (error) {
        console.error('Error al cargar los datos de películas:', error);
    }
}

// Generar estrellas basadas en vote_average
function generarEstrellas(promedioVotos) {
    const puntuacion = Math.round(promedioVotos / 2); // Convertir de escala 0-10 a 0-5
    let estrellas = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= puntuacion) {
            estrellas += '<i class="fa fa-star checked"></i>';
        } else {
            estrellas += '<i class="fa fa-star"></i>';
        }
    }
    
    return estrellas;
}

// Buscar películas
function buscarPeliculas(consulta) {
    const terminoBusqueda = consulta.toLowerCase();
    
    return datosPeliculas.filter(pelicula => {
        const titulo = pelicula.title ? pelicula.title.toLowerCase() : '';
        const eslogan = pelicula.tagline ? pelicula.tagline.toLowerCase() : '';
        const descripcion = pelicula.overview ? pelicula.overview.toLowerCase() : '';
        const generos = pelicula.genres ? pelicula.genres.map(genero => genero.name.toLowerCase()).join(' ') : '';
        
        return titulo.includes(terminoBusqueda) || 
            eslogan.includes(terminoBusqueda) || 
            descripcion.includes(terminoBusqueda) || 
            generos.includes(terminoBusqueda);
    });
}

// Mostrar lista de películas
function mostrarPeliculas(peliculas) {
    const lista = document.getElementById('lista');
    lista.innerHTML = '';
    
    peliculas.forEach(pelicula => {
        const elementoLista = document.createElement('li');
        elementoLista.className = 'list-group-item bg-dark text-light';
        elementoLista.style.cursor = 'pointer';
        
        elementoLista.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h5 class="mb-1">${pelicula.title}</h5>
                    <p class="mb-1">${pelicula.tagline || ''}</p>
                </div>
                <div>
                    ${generarEstrellas(pelicula.vote_average)}
                </div>
            </div>
        `;
        
        // Agregar evento click para mostrar detalles
        elementoLista.addEventListener('click', () => mostrarDetallesPelicula(pelicula));
        
        lista.appendChild(elementoLista);
    });
}

// Mostrar detalles de película en offcanvas
function mostrarDetallesPelicula(pelicula) {
    // Crear offcanvas si no existe
    let offcanvas = document.getElementById('movieOffcanvas');
    if (!offcanvas) {
        offcanvas = crearOffcanvas();
    }
    
    // Formatear los géneros
    const generos = pelicula.genres ? pelicula.genres.map(genero => genero.name).join(', ') : 'No disponible';
    
    // Formatear el año de lanzamiento
    const añoLanzamiento = pelicula.release_date ? new Date(pelicula.release_date).getFullYear() : 'No disponible';
    
    // Formatear la duración
    const duracion = pelicula.runtime ? `${pelicula.runtime} min` : 'No disponible';
    
    // Formatear el presupuesto y ganancias
    const presupuesto = pelicula.budget ? `$${pelicula.budget.toLocaleString()}` : 'No disponible';
    const ganancias = pelicula.revenue ? `$${pelicula.revenue.toLocaleString()}` : 'No disponible';
    
    // Actualizar contenido del offcanvas
    document.getElementById('offcanvasTitle').textContent = pelicula.title;
    document.getElementById('offcanvasOverview').textContent = pelicula.overview || 'Descripción no disponible';
    document.getElementById('offcanvasGenres').textContent = generos;
    document.getElementById('releaseYear').textContent = añoLanzamiento;
    document.getElementById('runtime').textContent = duracion;
    document.getElementById('budget').textContent = presupuesto;
    document.getElementById('revenue').textContent = ganancias;
    
    // Mostrar offcanvas
    const bsOffcanvas = new bootstrap.Offcanvas(offcanvas);
    bsOffcanvas.show();
}

// Crear el offcanvas
function crearOffcanvas() {
    const offcanvasHTML = `
        <div class="offcanvas offcanvas-top bg-dark text-light" tabindex="-1" id="movieOffcanvas">
            <div class="offcanvas-header">
                <h5 class="offcanvas-title" id="offcanvasTitle"></h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
            </div>
            <div class="offcanvas-body">
                <p id="offcanvasOverview"></p>
                <hr>
                <p><strong>Géneros:</strong> <span id="offcanvasGenres"></span></p>
                <div class="dropdown mt-3">
                    <button class="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        Más
                    </button>
                    <ul class="dropdown-menu">
                        <li><span class="dropdown-item-text"><strong>Año:</strong> <span id="releaseYear"></span></span></li>
                        <li><span class="dropdown-item-text"><strong>Duración:</strong> <span id="runtime"></span></span></li>
                        <li><span class="dropdown-item-text"><strong>Presupuesto:</strong> <span id="budget"></span></span></li>
                        <li><span class="dropdown-item-text"><strong>Ganancias:</strong> <span id="revenue"></span></span></li>
                    </ul>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', offcanvasHTML);
    return document.getElementById('movieOffcanvas');
}

// Manejar la búsqueda
function manejarBusqueda() {
    const entradaBusqueda = document.getElementById('inputBuscar');
    const terminoBusqueda = entradaBusqueda.value.trim();
    
    if (terminoBusqueda === '') {
        document.getElementById('lista').innerHTML = '';
        return;
    }
    
    const peliculasEncontradas = buscarPeliculas(terminoBusqueda);
    mostrarPeliculas(peliculasEncontradas);
}

// Cargar las películas para escribir y buscar
document.addEventListener('DOMContentLoaded', () => {
    cargarDatosPeliculas();
    
    const botonBuscar = document.getElementById('btnBuscar');
    const entradaBuscar = document.getElementById('inputBuscar');
    
    botonBuscar.addEventListener('click', manejarBusqueda);
    
    // Para buscar apretando el enter
    entradaBuscar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            manejarBusqueda();
        }
    });
});