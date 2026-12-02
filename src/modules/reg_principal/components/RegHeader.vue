<template>
  <div class="rp-header fixed top-0 left-0 right-0 z-50">

    <div class="rp-header-in">

      <!-- LOGO -->
      <div class="rp-brand" @click="irSeccion('rp-top')">

        <div class="rp-logo">

          <img src="https://barsi-img.b-cdn.net/recursos/logo-regentis.png" class="w-full h-full object-cover"
            draggable="false" />

        </div>

        <span class="rp-brand-name">
          Ofer<span class="rp-brand-dot">.lat</span>
        </span>

      </div>

      <!-- NAVEGACIÓN -->
      <nav class="rp-nav">
        <button type="button" @click="irSeccion('rp-rubros')">Rubros</button>
        <button type="button" @click="irSeccion('rp-negocios')">Negocios</button>
      </nav>

      <!-- ICONOS -->
      <div class="flex items-center gap-2">

        <!-- CARRITO -->
        <div v-if="!isLogged" id="icon-carrito-header" class="relative icon-btn p-0" @click="irCarritoAnonimo">

          <div class="ic-fill ic-cart">

            <i class="fa fa-shopping-cart"></i>

          </div>

          <span v-if="carritoCount > 0" class="notif-badge">

            {{ carritoCount }}

          </span>

        </div>

        <!-- COMPARTIR -->
        <div class="relative icon-btn p-0" @click="showCompartir = true">

          <div class="ic-fill ic-share">

            <i class="fa fa-mail-forward"></i>

          </div>

        </div>

        <!-- NO LOGUEADO -->
        <button v-if="!isLogged" @click="irLogin" class="icon-btn p-0">

          <div class="ic-fill ic-user">

            <i class="fa fa-user"></i>

          </div>

        </button>

        <!-- LOGUEADO -->
        <div v-else class="relative icon-btn p-0" @click="abrirMenuUsuario">

          <div class="avatar-mask">

            <img :src="user?.img_perfil
              ||
              'https://picsum.photos/80'
              " class="
          w-full
          h-full
          object-cover
        " />

          </div>

          <span v-if="favoritosCount > 0" class="notif-badge">

            {{ favoritosCount }}

          </span>

        </div>

      </div>

    </div>

    <!-- MODALES -->
    <ModalUsuario v-model="showModalUsuario" />
    <ModalMenuUsuario v-model="showMenuUsuario" />
    <LoginSelectorDialog v-model="showLoginSelector" @registrarse="loginFirebase" @pin="showPinDialog = true" />

    <PinCodeDialog v-model="showPinDialog" />
    <CompartirNegocioDialog v-model="showCompartir" :slug="data?.negocio?.slug
      ||
      ''
      " />

  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useUsuario } from '../../../services/usuarioService.js'
import ModalUsuario from '../../../components/ModalUsuario.vue'
import ModalMenuUsuario from '../../../components/ModalMenuUsuario.vue'
import { useTienda } from '../../../services/useTienda.js'
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch
}
  from 'vue'
import { bus } from '../../../services/eventBus.js'
import CompartirNegocioDialog
  from '../../../components/layout/CompartirNegocioDialog.vue'
import { useAnonimo }
  from '../../../services/anonimoService.js'



import LoginSelectorDialog
  from '../../../modules/retail/consumidor/XXV1_origen/components/LoginSelectorDialog.vue'

import PinCodeDialog
  from '../../../modules/retail/consumidor/XXV1_origen/components/PinCodeDialog.vue'

import {
  signInWithPopup
}
  from "firebase/auth"

import {
  auth,
  provider
}
  from '../../../services/firebase.js'

import axios
  from 'axios'


const { data } = useTienda()

const {
  anonimo,
  setNegocio
} = useAnonimo()

const user = computed(() => {
  return usuario.value?.user || null
})

const props = defineProps({

  showLogoLeft: {
    type: Boolean,
    default: false
  }

})

const api = axios.create({

  baseURL:
    import.meta.env.VITE_PUBLIC_URL_BASE

})

const router = useRouter()
const route = useRoute()

const showCompartir =
  ref(false)

const carritoCountLocal = ref(0)
const favoritosCountLocal = ref(0)

const showModalUsuario = ref(false)
const showMenuUsuario = ref(false)

const titulo = computed(() => {

  return 'Ofer.lat'

})

const {

  isLogged,

  usuario,

  setLoginData

} = useUsuario()

const showLoginSelector =
  ref(false)

const showPinDialog =
  ref(false)

/* =========================================
   NAVEGACIÓN INTERNA (rubros / negocios)
========================================= */
function irSeccion(id) {

  document
    .getElementById(id)
    ?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })

}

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

    const user =
      result.user

    const idToken =
      await user.getIdToken()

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

      const usu_id =
        res.data?.data?.usu_id

      router.replace(
        `/mod_registro/${usu_id}`
      )

    }

  }

  catch (e) {

    console.error(e)

  }

}

function abrirModalUsuario() {
  showModalUsuario.value = true
}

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

function abrirMenuUsuario() {

  router.push({

    path: '/Adfj_mis_favoritos',

    query: {

      titulo: 'Favoritos'

    }

  })

}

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

function irFavoritos() {

  router.push({
    path: '/Adfj_mis_favoritos',
    query: {
      titulo: 'Favoritos'
    }
  })
}

function irCarrito() {

  router.push({
    path: '/URl4_usuario_carrito',
    query: {
      titulo: 'Carrito de compras'
    }
  })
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
/* ============================= */
/* BARRA                         */
/* ============================= */

.rp-header {
  background: var(--bg);
  border-bottom: var(--bw) solid var(--ink);
}

.rp-header-in {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  height: 66px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* ============================= */
/* LOGO                          */
/* ============================= */

.rp-brand {
  display: flex;
  align-items: center;
  gap: .55rem;
  cursor: pointer;
  user-select: none;
}

.rp-logo {
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: 50%;
  border: var(--bw) solid var(--ink);
  background: #fff;
  box-shadow: var(--shadow-sm);
}

.rp-brand-name {
  font-family: var(--font-title);
  font-size: 1.3rem;
  font-weight: var(--title-weight);
  font-style: var(--title-style);
  line-height: 1;
  letter-spacing: var(--title-ls);
  text-transform: var(--title-case);
  color: var(--ink);
}

.rp-brand-dot {
  margin-left: 1px;
  font-family: var(--font-deco);
  font-size: calc(1.5rem * var(--deco-scale));
  font-weight: 600;
  font-style: normal;
  letter-spacing: 0;
  text-transform: none;
  color: var(--primary);
}

/* ============================= */
/* NAVEGACIÓN (solo pantallas    */
/* medianas o grandes)           */
/* ============================= */

.rp-nav {
  display: none;
}

@media (min-width: 640px) {

  .rp-nav {
    display: flex;
    gap: 1.6rem;
    margin-left: auto;
    margin-right: 1.2rem;
  }

}

.rp-nav button {
  padding: .2rem 0;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  font-family: var(--font-body);
  font-size: .75rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  color: var(--ink);
  cursor: pointer;
  transition: border-color .15s;
}

.rp-nav button:hover {
  border-bottom-color: var(--primary);
}

/* ============================= */
/* ICONOS                        */
/* ============================= */

.icon-btn {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: var(--bw) solid var(--ink);
  background: #fff;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform .1s, box-shadow .1s;
  /* SOLO PARA EL BADGE */
  overflow: visible;
}

.icon-btn:active {
  transform: translate(2px, 2px);
  box-shadow: none;
}

.icon-btn i {
  font-size: 14px;
  color: var(--ink);
}

.ic-fill {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.ic-cart {
  background: var(--accent);
}

.ic-share {
  background: var(--secondary);
}

.ic-user {
  background: var(--primary);
}

.avatar-mask {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  /* SOLO LA FOTO */
  overflow: hidden;
}

.notif-badge {
  position: absolute;
  top: -9px;
  right: -9px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 4px;
  border: 2px solid var(--ink);
  border-radius: 9999px;
  background: #EF4444;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
}
</style>