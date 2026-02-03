const axios = require('axios'); // Para hacer peticiones HTTP
const cheerio = require('cheerio'); // Para parsear el HTML
const url = require('url'); // Para manejar las URLs
const seenUrls = new Set(); // Para evitar procesar la misma URL múltiples veces

// Función para realizar la petición HTTP
async function fetchPage(urlToFetch) {
    try {
        const response = await axios.get(urlToFetch);
        return response.data;
    } catch (error) {
        console.error(`Error al obtener la página: ${urlToFetch}`, error.message);
        return null;
    }
}

// Función para extraer enlaces de la página HTML
function extractLinks(pageContent, baseUrl) {
    const $ = cheerio.load(pageContent);
    const links = [];
    $('a').each((index, element) => {
        const href = $(element).attr('href');
        if (href) {
            const absoluteUrl = url.resolve(baseUrl, href); // Convertir a URL absoluta
            if (isValidUrl(absoluteUrl) && !seenUrls.has(absoluteUrl)) {
                links.push(absoluteUrl);
                seenUrls.add(absoluteUrl);
            }
        }
    });
    return links;
}

// Función para validar las URLs
function isValidUrl(link) {
    return link.startsWith('http') || link.startsWith('https');
}

// Función principal para iniciar el crawling
async function crawl(initialUrl) {
    const queue = [initialUrl]; // Inicializamos la cola de URLs con la URL inicial
    seenUrls.add(initialUrl); // Marcamos la URL inicial como visitada

    while (queue.length > 0) {
        const currentUrl = queue.shift(); // Tomamos la siguiente URL en la cola

        console.log(`Crawling: ${currentUrl}`);

        const pageContent = await fetchPage(currentUrl); // Obtenemos el contenido de la página
        if (!pageContent) continue; // Si no se pudo obtener la página, saltamos al siguiente

        // Extraemos los enlaces de la página
        const links = extractLinks(pageContent, currentUrl);

        // Imprimimos los enlaces encontrados (o podrías hacer algo más con ellos)
        console.log(`Enlaces encontrados en ${currentUrl}:`, links);

        // Agregamos los enlaces no visitados a la cola
        queue.push(...links);
    }
}

// Empezamos el proceso de crawling con una URL inicial
const startingUrl = 'https://example.com'; // Cambia esto por la URL que quieras iniciar
crawl(startingUrl);
