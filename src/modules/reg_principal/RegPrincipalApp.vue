<template>

  <div class="rp-page min-h-screen pt-[66px]" :class="{ 'tienda-theme': temaActivo }">

    <!-- NAVBAR -->
    <RegHeader />

    <!-- HERO -->
    <RegHero />

    <!-- FRANJA -->
    <RegMarquee />

    <!-- RUBROS -->
    <section id="rp-rubros" class="rp-sec">

      <div class="rp-container">

        <div class="rp-head">
          <span class="rp-script">encuentra lo tuyo</span>
          <h2 class="rp-title">Elige tu <span class="rp-mark">rubro.</span></h2>
        </div>

        <RegSearch />

        <RegCategorias />

      </div>

    </section>

    <!-- NEGOCIOS -->
    <section id="rp-negocios" class="rp-sec">

      <div class="rp-container">

        <RegMiniApps />

      </div>

    </section>

    <!-- CIFRAS -->
    <RegStats />

    <PromoApkModal ref="promoRef" />

  </div>

</template>

<script setup>

import {
  ref,
  onMounted,
  onUnmounted
}
  from 'vue'

import RegHeader
  from './components/RegHeader.vue'

import RegSearch
  from './components/RegSearch.vue'

import PromoApkModal
  from './components/PromoApkModal.vue'

import RegCategorias
  from './components/RegCategorias.vue'

import RegMiniApps
  from './components/RegMiniApps.vue'

import RegHero
  from './components/RegHero.vue'

import RegMarquee
  from './components/RegMarquee.vue'

import RegStats
  from './components/RegStats.vue'

import {
  useUsuario
}
  from '../../services/usuarioService.js'

import {
  useTemaMercado
}
  from '../../services/useTemaMercado.js'


const {

  setNegIdTienda

} = useUsuario()

/* =========================================
   🎨 TEMA DEL MERCADO (VITE_PUBLIC_MERCADO_TEMA_ID)
========================================= */

const {

  TEMA_ID,
  temaActivo,
  cargarTema,
  quitarTema

} = useTemaMercado()

const promoRef =
  ref(null)

/* =========================================
   🔤 FUENTES POR DEFECTO
   (solo si NO hay tema: con tema, las fuentes
    llegan por el @import del estilo_css)
========================================= */

const FONTS_ID = 'rp-fonts'

function cargarFuentes() {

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

/* =========================================
   🔥 MERCADO
========================================= */
const MERCADO_ID =
  Number(
    import.meta.env
      .VITE_PUBLIC_MERCADO_ID
    || 0
  )

onMounted(async () => {

  setNegIdTienda(null)

  console.log(
    '🏪 mercado_id =>',
    MERCADO_ID,
    '🎨 tema_id =>',
    TEMA_ID
  )

  /* Sin tema configurado: paleta y fuentes por defecto */
  if (!TEMA_ID) {
    cargarFuentes()
    return
  }

  const ok = await cargarTema()

  /* El servidor no devolvió el tema: se queda lo de por defecto */
  if (!ok) {
    cargarFuentes()
  }

})

onUnmounted(() => {

  quitarTema()

  document.getElementById(FONTS_ID)?.remove()

})

</script>

<style>
/* ==========================================================
   🎨 reg_principal LEE LAS VARIABLES DEL TEMA
   (sin "scoped": las clases rp-* las comparten los componentes)

   Los valores de abajo son la paleta y personalidad POR
   DEFECTO (clog_pop). :where() les quita especificidad para
   que cualquier tema (.tienda-theme) los reemplace.
========================================================== */

:where(.rp-page) {

  /* paleta */
  --bg: #FBF3E0;
  --primary: #FF5FB5;
  --secondary: #B79CFF;
  --accent: #FFE14D;
  --text: #141414;
  --ink: #141414;
  --c1: #B79CFF;
  --c2: #FF8A3D;
  --c3: #FFE14D;
  --c4: #5EE0B2;

  /* fuentes */
  --font-title: "Archivo Black", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
  --font-deco: "Caveat", cursive;
  --title-weight: 400;
  --deco-scale: 1;

  /* forma */
  --bw: 3px;
  --radius: 20px;
  --radius-sm: 14px;
  --pill: 999px;
  --shadow: 5px 5px 0 var(--ink);
  --shadow-sm: 3px 3px 0 var(--ink);
  --shadow-lg: 8px 8px 0 var(--ink);

  /* texto */
  --title-case: uppercase;
  --title-ls: -.01em;
  --title-style: normal;
  --label-case: uppercase;
  --label-ls: .08em;

  /* detalles */
  --hl-rot: -1.5deg;
  --frame-rot: 1.5deg;

  /* fondos y botones */
  --hero-bg: var(--primary);
  --hero-fg: var(--ink);
  --page-bg: var(--bg);
  --marquee-bg: var(--ink);
  --marquee-fg: var(--bg);
  --btn-bg: var(--ink);
  --btn-fg: var(--bg);
  --btn-shadow: 4px 4px 0 var(--accent);
  --stats-bg: var(--c4);
  --chip-active: var(--accent);
}

.rp-page {
  background: var(--page-bg);
  color: var(--text);
  font-family: var(--font-body);
  overflow-x: hidden;
}

/* al navegar con los botones, que no tape el navbar fijo */
.rp-page [id^="rp-"] {
  scroll-margin-top: 66px;
}

.rp-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.rp-sec {
  padding: clamp(2rem, 6vw, 3.5rem) 0;
  border-bottom: var(--bw) solid var(--ink);
}

.rp-head {
  margin-bottom: 1.4rem;
}

.rp-script {
  display: block;
  margin-bottom: .2rem;
  font-family: var(--font-deco);
  font-size: calc(1.5rem * var(--deco-scale));
  line-height: 1;
  color: var(--ink);
  transform: rotate(-2deg);
  transform-origin: left center;
}

/* .rp-page delante: gana al h2 del base_css del tema */
.rp-page .rp-title {
  margin: 0;
  font-family: var(--font-title);
  font-size: clamp(1.9rem, 5vw, 3rem);
  font-weight: var(--title-weight);
  font-style: var(--title-style);
  line-height: 1.05;
  letter-spacing: var(--title-ls);
  text-transform: var(--title-case);
  color: var(--ink);
}

.rp-mark {
  display: inline-block;
  padding: 0 .3em;
  background: var(--accent);
  border: var(--bw) solid var(--ink);
  border-radius: calc(var(--radius-sm) / 2);
  box-shadow: var(--shadow-sm);
  transform: rotate(var(--hl-rot));
}
</style>