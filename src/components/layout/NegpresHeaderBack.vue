<template>

  <header class="nh" :style="{ '--nh-fallback': colorFallback }">

    <!-- Volver -->
    <button v-if="!isNegocioHome" type="button" class="nh-btn" aria-label="Volver" @click="goBack">

      <i class="fa fa-arrow-left"></i>

    </button>

    <!-- Marca -->
    <div class="nh-brand">

      <img class="nh-logo" :src="data?.negocio?.img_logo || LOGO_DEFAULT" alt="Logo">

      <span class="nh-title">
        {{ titulo }}
      </span>

    </div>

    <!-- Acciones -->
    <div class="nh-actions">

      <!-- Carrito anónimo -->
      <button v-if="!isLogged" id="icon-carrito-header" type="button" class="nh-btn" aria-label="Carrito"
        @click="irCarritoAnonimo">

        <i class="fa fa-shopping-cart"></i>

        <span v-if="carritoCount > 0" class="nh-badge">
          {{ carritoCount }}
        </span>

      </button>

      <!-- Compartir -->
      <button type="button" class="nh-btn" aria-label="Compartir" @click="showCompartir = true">

        <i class="fa fa-share-alt"></i>

      </button>

      <!-- Sin sesión -->
      <button v-if="!isLogged" type="button" class="nh-btn" aria-label="Ingresar" @click="irLogin">

        <i class="fa fa-user"></i>

      </button>

      <!-- Con sesión -->
      <button v-else type="button" class="nh-btn" aria-label="Menú" @click="abrirMenuUsuario">

        <span class="nh-avatar">

          <img :src="user?.img_perfil || 'https://picsum.photos/80'" alt="Perfil">

        </span>

        <span v-if="favoritosCount > 0" class="nh-badge">
          {{ favoritosCount }}
        </span>

      </button>

    </div>

  </header>

  <!-- Modales -->
  <ModalUsuario v-model="showModalUsuario" />
  <ModalMenuUsuario v-model="showMenuUsuario" />
  <LoginSelectorDialog v-model="showLoginSelector" @registrarse="loginFirebase" @pin="showPinDialog = true" />

  <PinCodeDialog v-model="showPinDialog" />
  <CompartirNegocioDialog v-model="showCompartir" :slug="data?.negocio?.slug || ''" />

</template>

<script setup>

import { useRouter, useRoute } from 'vue-router'
import { useUsuario } from '../../services/usuarioService.js'
import { useMercado } from '../../services/useMercado.js'
import ModalUsuario from '../ModalUsuario.vue'
import ModalMenuUsuario from '../ModalMenuUsuario.vue'
import { useTienda } from '../../services/useTienda.js'
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch
}
  from 'vue'
import { bus } from '../../services/eventBus.js'
import CompartirNegocioDialog
  from './CompartirNegocioDialog.vue'
import { useAnonimo }
  from '../../services/anonimoService.js'

import LoginSelectorDialog
  from '../../modules/retail/consumidor/XXV1_origen/components/LoginSelectorDialog.vue'

import PinCodeDialog
  from '../../modules/retail/consumidor/XXV1_origen/components/PinCodeDialog.vue'

import {
  signInWithPopup
}
  from "firebase/auth"

import {
  auth,
  provider
}
  from '../../services/firebase.js'

import axios
  from 'axios'

const LOGO_DEFAULT =
  'https://barsi-img.b-cdn.net/recursos/logo-regentis.png'

/* =========================================
   PROPS (se mantiene por compatibilidad)
========================================= */

const props = defineProps({

  showLogoLeft: {
    type: Boolean,
    default: false
  }

})

/* =========================================
   DATA
========================================= */

const { data } = useTienda()

const { mercado } = useMercado()

const {
  anonimo,
  setNegocio
} = useAnonimo()

const {

  isLogged,

  usuario,

  setLoginData

} = useUsuario()

const user = computed(() => {
  return usuario.value?.user || null
})

const api = axios.create({

  baseURL:
    import.meta.env.VITE_PUBLIC_URL_BASE

})

const router = useRouter()
const route = useRoute()

/* =========================================
   COLOR (fuera de la tienda no hay tema)
========================================= */

const colorFallback = computed(() => {

  return mercado.value?.topnavbar_color
    || '#FD7635'

})

/* =========================================
   ESTADO
========================================= */

const showCompartir =
  ref(false)

const carritoCountLocal = ref(0)
const favoritosCountLocal = ref(0)

const showModalUsuario = ref(false)
const showMenuUsuario = ref(false)

const showLoginSelector =
  ref(false)

const showPinDialog =
  ref(false)

/* =========================================
   TITULO
========================================= */

const titulo = computed(() => {

  return route.query.titulo
    || data.value?.negocio?.nombre
    || 'Tienda'

})

/* =========================================
   LOGIN
========================================= */

function irLogin() {

  showLoginSelector.value = true

}

async function loginFirebase() {

  try {

    const result =
      await signInWithPopup(

        auth,
        provider

      )

    const userFirebase =
      result.user

    const idToken =
      await userFirebase.getIdToken()

    const res =
      await api.post(

        '/coral/crearUsuarioFirebase',

        {

          token:
            idToken

        }

      )

    if (

      res.data.status
      ===
      'ok'

    ) {

      setLoginData(
        res.data
      )

      router.replace(
        `/`
      )

    }

  }

  catch (e) {

    console.error(e)

  }

}

/* =========================================
   RUTA
========================================= */

const isNegocioHome =
  computed(() => {

    return String(
      route.name || ''
    ) === 'CV2K_negocio'

      ||

      String(
        route.path || ''
      ).startsWith('/CV2K_negocio/')

  })

/* =========================================
   MENUS
========================================= */

function abrirMenuUsuario() {

  showMenuUsuario.value = true

}

function irCarritoAnonimo() {

  router.push({

    path:
      '/RF5S_anonimo_carrito',

    query: {

      titulo:
        'Carrito'

    }

  })

}

function goBack() {

  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }

}

/* =========================================
   CONTADORES
========================================= */

function updateCounts(payload) {

  carritoCountLocal.value =
    payload.carrito || 0

  favoritosCountLocal.value =
    payload.favoritos || 0

}

onMounted(() => {
  bus.on('header:updateCounts', updateCounts)
})

onUnmounted(() => {
  bus.off('header:updateCounts', updateCounts)
})

watch(

  () => data.value?.negocio?.neg_id,

  (neg_id) => {

    if (!neg_id)
      return

    setNegocio(
      neg_id
    )

  },

  {
    immediate: true
  }

)

const favoritosCount = computed(() => {

  return favoritosCountLocal.value
    || data.value?.favoritos_count
    || 0

})

const carritoCount = computed(() => {

  return (

    anonimo.value?.productos

      ?.reduce(

        (
          sum,
          p
        ) =>

          sum +

          Number(
            p.cantidad || 0
          ),

        0

      )

    ||

    0

  )

})

</script>

<style scoped>
/*
 * Barra superior plana (flat UI).
 * Colores, en orden de prioridad:
 *   --nh-bg / --nh-fg  -> para forzar un color desde fuera
 *   --primary / --on-primary -> los pone el tema de la tienda
 *   --nh-fallback -> color del mercado (pantallas sin tema)
 */
.nh {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 66px;
  padding: 0 0.75rem;
  background: var(--nh-bg, var(--primary, var(--nh-fallback, #fd7635)));
  color: var(--nh-fg, var(--on-primary, #fff));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* ---------- Botones de ícono ---------- */

.nh-btn {
  position: relative;
  display: grid;
  flex: 0 0 42px;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
}

.nh-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.nh-btn:active {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0.92);
}

/* ---------- Marca ---------- */

.nh-brand {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.nh-logo {
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  padding: 2px;
  border-radius: 12px;
  background: #fff;
  object-fit: cover;
}

.nh-title {
  min-width: 0;
  overflow: hidden;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Acciones ---------- */

.nh-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.15rem;
}

.nh-avatar {
  display: block;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border: 2px solid currentColor;
  border-radius: 50%;
}

.nh-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ---------- Contadores ---------- */

.nh-badge {
  position: absolute;
  top: 2px;
  right: 0;
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border: 2px solid var(--nh-bg, var(--primary, var(--nh-fallback, #fd7635)));
  border-radius: 50rem;
  background: #ef4444;
  color: #fff;
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 1;
}
</style>