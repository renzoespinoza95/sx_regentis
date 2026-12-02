<template>

  <div ref="raiz" class="rp-search-wrap">

    <!-- Caja de búsqueda -->
    <form class="rp-search" role="search" @submit.prevent="buscar">

      <i class="fa fa-search"></i>

      <input ref="inputRef" v-model="texto" type="text" class="rp-search-input"
        placeholder="Buscar por nombre del negocio ..." autocomplete="off" enterkeyhint="search" role="combobox"
        aria-autocomplete="list" :aria-expanded="mostrarPanel" @focus="abierto = true" @keydown.down.prevent="mover(1)"
        @keydown.up.prevent="mover(-1)" @keydown.esc="abierto = false" />

      <button v-if="texto" type="button" class="rp-search-clear" aria-label="Limpiar búsqueda" @click="limpiar(true)">
        <i class="fa fa-times"></i>
      </button>

    </form>

    <!-- Sugerencias: logo · rubro · nombre -->
    <ul v-if="mostrarPanel" ref="panelRef" class="rp-sug" role="listbox">

      <li v-for="(n, i) in resultados" :key="n.neg_id" role="option" :aria-selected="i === activo" class="rp-sug-item"
        :class="{ 'is-active': i === activo }" @mouseenter="activo = i" @click="irNegocio(n)">

        <img class="rp-sug-logo" :src="n.logo" alt="" loading="lazy">

        <span class="rp-sug-rubro">{{ n.rubroTxt }}</span>

        <span class="rp-sug-name">{{ n.nombre }}</span>

      </li>

      <li v-if="!resultados.length" class="rp-sug-empty">
        No encontramos negocios con “{{ consulta }}”.
      </li>

      <li v-else-if="total > resultados.length" class="rp-sug-more">
        Mostrando {{ resultados.length }} de {{ total }}. Escribe más para afinar la búsqueda.
      </li>

    </ul>

  </div>

</template>

<script setup>

import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePrincipal } from '../../../services/usePrincipal'

/* =========================================
   CONSTANTES
========================================= */

const MIN_CARACTERES = 2
const MAX_RESULTADOS = 8
const LOGO_DEFAULT = 'https://barsi-img.b-cdn.net/recursos/sg3f.png'

/* =========================================
   DATA (todos los negocios del mercado)
========================================= */

const q = usePrincipal()

const dataLocal = ref(null)

/* Sin Vue Query: se carga con refetch */
if (!q.data) {

  onMounted(async () => {
    dataLocal.value = await q.refetch()
  })

}

const fuente = computed(() => {

  return q.data?.value
    || dataLocal.value
    || {}

})

/* =========================================
   ESTADO
========================================= */

const router = useRouter()

const raiz = ref(null)
const inputRef = ref(null)
const panelRef = ref(null)

const texto = ref('')
const consulta = ref('')
const abierto = ref(false)
const activo = ref(-1)

let timer = null

/* =========================================
   UTILIDADES
========================================= */

function normalizar(valor = '') {

  return String(valor)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

}

/* "🛒 Abarrotes" o "🛒 Abarrotes +2" */
function textoRubro(rubros) {

  const lista = Array.isArray(rubros) ? rubros : []

  if (!lista.length) {
    return '🏪 Negocio'
  }

  const primero = lista[0]

  const base = `${primero.icono || '🏪'} ${primero.nombre || ''}`.trim()

  return lista.length > 1
    ? `${base} +${lista.length - 1}`
    : base

}

/* =========================================
   ÍNDICE DE NEGOCIOS
========================================= */

const indice = computed(() => {

  const lista = fuente.value.negocios || []

  return lista.map(n => ({
    neg_id: n.neg_id,
    nombre: n.nombre || '',
    logo: n.img_logo || LOGO_DEFAULT,
    rubroTxt: textoRubro(n.rubros),
    nombreNorm: normalizar(n.nombre)
  }))

})

/* =========================================
   RESULTADOS
========================================= */

const coincidencias = computed(() => {

  const txt = normalizar(consulta.value)

  if (txt.length < MIN_CARACTERES) {
    return []
  }

  const palabras = txt.split(/\s+/).filter(Boolean)

  /* 0 = empieza igual · 1 = lo contiene */
  const puntaje = (item) => item.nombreNorm.startsWith(txt) ? 0 : 1

  return indice.value
    .filter(item => palabras.every(w => item.nombreNorm.includes(w)))
    .sort((a, b) =>
      puntaje(a) - puntaje(b)
      || a.nombreNorm.localeCompare(b.nombreNorm)
    )

})

const total = computed(() => coincidencias.value.length)

const resultados = computed(() => coincidencias.value.slice(0, MAX_RESULTADOS))

const mostrarPanel = computed(() =>
  abierto.value && consulta.value.length >= MIN_CARACTERES
)

/* =========================================
   ESCRITURA (con pequeña espera)
========================================= */

watch(texto, (valor) => {

  clearTimeout(timer)

  abierto.value = true

  timer = setTimeout(() => {
    consulta.value = valor.trim()
  }, 150)

})

watch(consulta, () => {
  activo.value = -1
})

/* =========================================
   ACCIONES
========================================= */

function buscar() {

  /* Enter: abre el marcado o, si no hay, el primero */
  const elegido = resultados.value[activo.value] || resultados.value[0]

  if (elegido) {
    irNegocio(elegido)
    return
  }

  /* Sin resultados: aplica la búsqueda y muestra el aviso */
  clearTimeout(timer)

  consulta.value = texto.value.trim()

  abierto.value = true

}

function limpiar(enfocar = false) {

  clearTimeout(timer)

  texto.value = ''
  consulta.value = ''
  activo.value = -1
  abierto.value = false

  if (enfocar) {
    inputRef.value?.focus()
  }

}

function irNegocio(n) {

  const destino = `/CV2K_negocio/${n.neg_id}?titulo=${encodeURIComponent(n.nombre)}`

  limpiar()

  router.push(destino)

}

/* =========================================
   TECLADO
========================================= */

async function mover(direccion) {

  const n = resultados.value.length

  if (!n) {
    return
  }

  abierto.value = true

  activo.value = activo.value === -1
    ? (direccion > 0 ? 0 : n - 1)
    : (activo.value + direccion + n) % n

  await nextTick()

  panelRef.value
    ?.querySelector('.is-active')
    ?.scrollIntoView({ block: 'nearest' })

}

/* =========================================
   CERRAR AL TOCAR FUERA
========================================= */

function alTocarFuera(e) {

  if (raiz.value && !raiz.value.contains(e.target)) {
    abierto.value = false
  }

}

onMounted(() => {
  document.addEventListener('click', alTocarFuera)
})

onUnmounted(() => {

  document.removeEventListener('click', alTocarFuera)

  clearTimeout(timer)

})

</script>

<style scoped>
.rp-search-wrap {
  position: relative;
  z-index: 30;
  margin-bottom: 1.1rem;
}

/* ---------- Caja ---------- */

.rp-search {
  display: flex;
  align-items: center;
  gap: .75rem;
  margin: 0;
  padding: .7rem 1.2rem;
  background: #fff;
  border: var(--bw) solid var(--ink);
  border-radius: var(--pill);
  box-shadow: var(--shadow);
}

.rp-search i {
  color: var(--ink);
}

.rp-search-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: .95rem;
  font-weight: 500;
  color: var(--ink);
}

.rp-search-input::placeholder {
  color: color-mix(in srgb, var(--ink) 55%, transparent);
}

.rp-search-clear {
  display: grid;
  flex: 0 0 26px;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  transition: background .15s;
}

.rp-search-clear:hover {
  background: color-mix(in srgb, var(--accent) 45%, #fff);
}

/* ---------- Panel de sugerencias ---------- */

.rp-sug {
  position: absolute;
  top: calc(100% + .5rem);
  right: 0;
  left: 0;
  max-height: min(60vh, 420px);
  margin: 0;
  padding: .4rem;
  overflow-y: auto;
  list-style: none;
  background: #fff;
  border: var(--bw) solid var(--ink);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.rp-sug-item {
  display: flex;
  align-items: center;
  gap: .65rem;
  padding: .45rem .55rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.rp-sug-item.is-active {
  background: color-mix(in srgb, var(--accent) 35%, #fff);
}

/* 1) LOGO */
.rp-sug-logo {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  object-fit: cover;
  background: #fff;
  border: 2px solid var(--ink);
  border-radius: var(--radius-sm);
}

/* 2) RUBRO */
.rp-sug-rubro {
  flex: 0 1 auto;
  max-width: 38%;
  overflow: hidden;
  padding: .15rem .6rem;
  background: var(--accent);
  border: 2px solid var(--ink);
  border-radius: var(--pill);
  font-size: .65rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  color: var(--ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 3) NOMBRE */
.rp-sug-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: .9rem;
  font-weight: 700;
  color: var(--ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rp-sug-empty,
.rp-sug-more {
  padding: .8rem .6rem;
  font-size: .85rem;
  text-align: center;
  color: var(--ink);
  opacity: .75;
}
</style>