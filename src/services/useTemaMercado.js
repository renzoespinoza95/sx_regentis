import { computed, onMounted, onUnmounted, ref } from 'vue'
import axios from 'axios'
import { firma } from './security.js'

/* =========================================
   TEMA DEL MERCADO (reg_principal, mod_404 ...)
   Se elige con VITE_PUBLIC_MERCADO_TEMA_ID
========================================= */

const TEMA_ID = Number(
    import.meta.env.VITE_PUBLIC_MERCADO_TEMA_ID || 0
)

const MERCADO_ID = Number(
    import.meta.env.VITE_PUBLIC_MERCADO_ID || 0
)

const CACHE_KEY = `regentis_tema_${TEMA_ID}`

/* ids propios: no chocan con los de la tienda (tn-theme-*) */
const STYLE_BASE_ID = 'rp-theme-base'
const STYLE_ESTILO_ID = 'rp-theme-estilo'

const tema = ref(null)

/* =========================================
   <style> EN EL HEAD
========================================= */

function setStyle(id, css) {

    let el = document.getElementById(id)

    if (!el) {
        el = document.createElement('style')
        el.id = id
        document.head.appendChild(el)
    }

    if (el.textContent !== css) {
        el.textContent = css
    }

}

function aplicar(t) {

    if (!t?.base_css) {
        return false
    }

    /* El base va primero y el estilo después:
       así las variables del estilo siempre ganan. */
    setStyle(STYLE_BASE_ID, t.base_css)
    setStyle(STYLE_ESTILO_ID, t.estilo_css || '')

    tema.value = t

    return true

}

function quitarTema() {

    document.getElementById(STYLE_BASE_ID)?.remove()
    document.getElementById(STYLE_ESTILO_ID)?.remove()

    tema.value = null

}

/* =========================================
   FUENTES POR DEFECTO
   (solo si NO hay tema: con tema, las fuentes
    llegan por el @import del estilo_css)
========================================= */

const FONTS_ID = 'rp-fonts'

function cargarFuentesPorDefecto() {

    if (document.getElementById(FONTS_ID)) {
        return
    }

    const link = document.createElement('link')

    link.id = FONTS_ID
    link.rel = 'stylesheet'
    link.href =
        'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;700&family=Caveat:wght@600&display=swap'

    document.head.appendChild(link)

}

function quitarFuentesPorDefecto() {

    document.getElementById(FONTS_ID)?.remove()

}

/* =========================================
   CACHÉ
========================================= */

function leerCache() {

    try {

        return JSON.parse(
            localStorage.getItem(CACHE_KEY) || 'null'
        )

    } catch {

        return null

    }

}

function guardarCache(t) {

    try {

        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                tema_id: t.tema_id,
                nombre_tema: t.nombre_tema,
                base_css: t.base_css,
                estilo_css: t.estilo_css
            })
        )

    } catch {
        /* sin espacio / modo privado: se ignora */
    }

}

/* =========================================
   CARGA
   Devuelve true si quedó un tema aplicado.
========================================= */

async function cargarTema() {

    if (!TEMA_ID) {
        console.warn('🎨 VITE_PUBLIC_MERCADO_TEMA_ID no está definido')
        return false
    }

    /* 1) Caché: se pinta al instante */
    const cache = leerCache()

    if (cache) {
        aplicar(cache)
        console.log('🎨 tema desde caché =>', cache.nombre_tema)
    }

    /* 2) Servidor: se revalida en segundo plano
          (/app/principal con solo_tema = respuesta liviana) */
    try {

        const { xin, yuan } = firma()

        const res = await axios.post('/app/principal', {
            mercado_id: MERCADO_ID,
            tema_id: TEMA_ID,
            solo_tema: true,
            xin,
            yuan
        })

        const t = res.data?.data?.tema

        if (res.data?.status === 'ok' && t?.base_css) {

            aplicar(t)
            guardarCache(t)

            console.log('🎨 tema aplicado =>', t.nombre_tema)

            return true

        }

        console.warn(
            '🎨 el servidor no devolvió el tema',
            TEMA_ID,
            res.data
        )

    } catch (e) {

        console.error(
            '🎨 error al pedir el tema',
            TEMA_ID,
            '| HTTP',
            e.response?.status,
            '|',
            e.response?.data?.msg || e.message
        )

    }

    return !!cache

}

/* =========================================
   USO EN UNA PÁGINA (una sola línea)

   const { temaActivo } = usarTemaPagina()

   Carga el tema al montar y lo quita al salir.
   Un contador evita quitarlo cuando se navega
   de una página con tema a otra con tema.
========================================= */

let usos = 0

export function usarTemaPagina() {

    onMounted(async () => {

        usos++

        /* Sin tema configurado: paleta y fuentes por defecto */
        if (!TEMA_ID) {
            cargarFuentesPorDefecto()
            return
        }

        const ok = await cargarTema()

        /* El servidor no devolvió el tema: se queda lo de por defecto */
        if (!ok) {
            cargarFuentesPorDefecto()
        }

        /* Si la página se cerró mientras cargaba */
        if (usos === 0) {
            quitarTema()
            quitarFuentesPorDefecto()
        }

    })

    onUnmounted(() => {

        usos = Math.max(0, usos - 1)

        if (usos === 0) {
            quitarTema()
            quitarFuentesPorDefecto()
        }

    })

    return {
        TEMA_ID,
        tema,
        temaActivo: computed(() => !!tema.value)
    }

}

export function useTemaMercado() {

    return {
        TEMA_ID,
        tema,
        temaActivo: computed(() => !!tema.value),
        cargarTema,
        quitarTema
    }

}