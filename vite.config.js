import { defineConfig } from "vite";

// Configuración del servidor de desarrollo.
export default defineConfig({

    // Indica que la carpeta code contiene la página.
    root: "code",

    // Configura el servidor local.
    server: {
        host: "127.0.0.1"
    }

});
