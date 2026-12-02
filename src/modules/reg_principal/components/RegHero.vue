<template>

  <section id="rp-top" class="rp-hero">

    <div class="rp-hero-in">

      <!-- TEXTO -->
      <div class="rp-hero-text">

        <span class="rp-pill">
          <i class="rp-pill-dot"></i>
          Tu mercado, en el celular
        </span>

        <h1 class="rp-hero-title">
          <span>Compra</span>
          <span class="rp-hl">local</span>
          <span>sin vueltas.</span>
        </h1>

        <p class="rp-hero-sub">
          Descubre los negocios de tu mercado, mira sus productos
          y haz tu pedido en segundos.
        </p>

        <div class="rp-hero-cta">

          <button type="button" class="rp-btn-dark" @click="irA('rp-negocios')">
            Ver negocios <i class="fa fa-arrow-right"></i>
          </button>

          <button type="button" class="rp-link-script" @click="irA('rp-rubros')">
            o explora por rubro ↓
          </button>

        </div>

        <p v-if="totalNegocios" class="rp-note">
          <i class="rp-note-dot"></i>
          <b>{{ totalNegocios }}</b> negocios ya venden en Ofer.lat
        </p>

      </div>

      <!-- SLIDER ENMARCADO -->
      <div class="rp-hero-media">

        <div class="rp-frame-wrap">

          <div class="rp-frame">

            <!-- Slides: arrastre con mouse, touch nativo, teclado -->
            <div ref="container" class="rp-slides no-scrollbar" :class="{ dragging }" tabindex="0"
              @mousedown="onMouseDown" @mousemove="onMouseMove" @mouseup="onMouseUp" @mouseleave="onMouseLeave"
              @touchstart.passive="detenerAuto" @touchend="iniciarAuto" @touchcancel="iniciarAuto"
              @scroll.passive="onScroll" @keydown.left.prevent="manual(-1)" @keydown.right.prevent="manual(1)">

              <div v-for="(item, index) in slides" :key="index" class="rp-slide">

                <img :src="item" draggable="false" />

              </div>

              <!-- sin banners -->
              <div v-if="!slides.length" class="rp-slide rp-slide-empty">
                🛍️
              </div>

            </div>

            <!-- Flechas e indicadores -->
            <template v-if="slides.length > 1">

              <button type="button" class="rp-arrow prev" aria-label="Anterior" @click="manual(-1)">
                <i class="fa fa-chevron-left"></i>
              </button>

              <button type="button" class="rp-arrow next" aria-label="Siguiente" @click="manual(1)">
                <i class="fa fa-chevron-right"></i>
              </button>

              <div class="rp-dots">
                <button v-for="(dot, i) in slides" :key="i" type="button" :class="{ active: currentIndex === i }"
                  :aria-label="'Ir al banner ' + (i + 1)" @click="irASlide(i)"></button>
              </div>

            </template>

          </div>

          <span class="rp-sticker rp-sticker-top">¡Nuevo!</span>

          <span v-if="slides.length > 1" class="rp-sticker rp-sticker-bottom">
            Desliza <i class="fa fa-arrows-h"></i>
          </span>

        </div>

      </div>

    </div>

    <!-- círculo decorativo -->
    <div class="rp-orb"></div>

  </section>

</template>

<script setup>
import { usePrincipal } from '../../../services/usePrincipal'
import {
  ref,
  watch,
  watchEffect,
  nextTick,
  onMounted,
  onBeforeUnmount
}
  from 'vue'

/* =========================================
   CONSTANTES
========================================= */

/* cada cuántos milisegundos cambia solo */
const AUTOPLAY_MS = 4000

/* píxeles de arrastre con mouse para cambiar de banner */
const UMBRAL_ARRASTRE = 50

/* =========================================
   DATA
========================================= */

const container = ref(null)

const slides = ref([])

const totalNegocios = ref(0)

const currentIndex = ref(0)

const dragging = ref(false)

const q = usePrincipal()

function aplicar(d) {

  slides.value =

    d?.sliders
      ?.map(s => s.img)
      .filter(Boolean)

    ||

    []

  totalNegocios.value =
    d?.negocios?.length || 0

}

if (q.data) {
  // Vue Query
  watchEffect(() => {
    if (q.data.value) {
      aplicar(q.data.value)
    }
  })
} else {
  // axios directo
  onMounted(async () => {
    const data = await q.refetch()
    aplicar(data)
  })
}

/* =========================================
   BOTONES DEL TEXTO (ir a una sección)
========================================= */

function irA(id) {

  document
    .getElementById(id)
    ?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })

}

/* =========================================
   NAVEGACIÓN DEL SLIDER
========================================= */

/* mientras dura el desplazamiento suave, el scroll
   no debe cambiar el indicador por los banners intermedios */
let bloqueoScroll = 0

function irASlideSuave(i) {

  const el = container.value
  const n = slides.value.length

  if (!el || !n) {
    return
  }

  /* da la vuelta: del último pasa al primero y al revés */
  const idx = ((i % n) + n) % n

  currentIndex.value = idx

  bloqueoScroll = Date.now() + 700

  el.scrollTo({
    left: el.clientWidth * idx,
    behavior: 'smooth'
  })

}

/* flechas / teclado */
function manual(delta) {

  irASlideSuave(currentIndex.value + delta)

  iniciarAuto()

}

/* indicadores */
function irASlide(i) {

  irASlideSuave(i)

  iniciarAuto()

}

/* el scroll (touch, rueda, arrastre) mantiene el indicador al día */
let raf = 0

function onScroll() {

  if (raf || Date.now() < bloqueoScroll) {
    return
  }

  raf = requestAnimationFrame(() => {

    raf = 0

    const el = container.value

    if (!el || !el.clientWidth) {
      return
    }

    currentIndex.value = Math.round(el.scrollLeft / el.clientWidth)

  })

}

/* =========================================
   ARRASTRE CON MOUSE
   (en touch el scroll es nativo)
========================================= */

let isDown = false
let startX = 0
let lastX = 0
let startScroll = 0
let startIndex = 0

function onMouseDown(e) {

  const el = container.value

  if (!el || e.button !== 0 || slides.value.length < 2) {
    return
  }

  isDown = true
  dragging.value = true

  startX = e.pageX
  lastX = e.pageX
  startScroll = el.scrollLeft
  startIndex = currentIndex.value

  /* durante el arrastre: sin imán ni suavizado */
  el.style.scrollSnapType = 'none'
  el.style.scrollBehavior = 'auto'

  detenerAuto()

}

function onMouseMove(e) {

  if (!isDown) {
    return
  }

  e.preventDefault()

  lastX = e.pageX

  container.value.scrollLeft = startScroll - (e.pageX - startX)

}

function finArrastre(x) {

  if (!isDown) {
    return
  }

  isDown = false
  dragging.value = false

  const el = container.value

  if (el) {
    el.style.scrollSnapType = ''
    el.style.scrollBehavior = ''
  }

  const diff = x - startX
  const ultimo = slides.value.length - 1

  let destino = startIndex

  if (diff < -UMBRAL_ARRASTRE) {
    destino = Math.min(startIndex + 1, ultimo)
  } else if (diff > UMBRAL_ARRASTRE) {
    destino = Math.max(startIndex - 1, 0)
  }

  irASlideSuave(destino)

  iniciarAuto()

}

function onMouseUp(e) {

  finArrastre(e.pageX)

}

function onMouseLeave() {

  finArrastre(lastX)

}

/* =========================================
   🔥 AUTOPLAY (cada 4 segundos)
========================================= */

let timer = null

function detenerAuto() {

  if (timer) {
    clearInterval(timer)
    timer = null
  }

}

function iniciarAuto() {

  detenerAuto()

  /* con 0 o 1 banner no hay nada que mover */
  if (slides.value.length < 2) {
    return
  }

  timer = setInterval(() => {

    /* si se está arrastrando, espera */
    if (isDown) {
      return
    }

    irASlideSuave(currentIndex.value + 1)

  }, AUTOPLAY_MS)

}

/* =========================================
   CICLO DE VIDA
========================================= */

/* al llegar (o cambiar) los banners: vuelve al primero y arranca */
watch(

  () => slides.value.length,

  async () => {

    await nextTick()

    currentIndex.value = 0

    container.value?.scrollTo({
      left: 0,
      behavior: 'auto'
    })

    iniciarAuto()

  },

  { immediate: true }

)

/* si cambia el ancho de la ventana, mantiene el banner centrado */
function alCambiarTamano() {

  const el = container.value

  if (!el) {
    return
  }

  el.scrollTo({
    left: el.clientWidth * currentIndex.value,
    behavior: 'auto'
  })

}

/* pestaña oculta: pausa; visible: retoma */
function alCambiarVisibilidad() {

  if (document.hidden) {
    detenerAuto()
  } else {
    iniciarAuto()
  }

}

onMounted(() => {

  iniciarAuto()

  window.addEventListener('resize', alCambiarTamano)
  document.addEventListener('visibilitychange', alCambiarVisibilidad)

})

onBeforeUnmount(() => {

  detenerAuto()

  if (raf) {
    cancelAnimationFrame(raf)
  }

  window.removeEventListener('resize', alCambiarTamano)
  document.removeEventListener('visibilitychange', alCambiarVisibilidad)

})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  scrollbar-width: none;
}

/* ============================= */
/* SECCIÓN (fondo = --hero-bg)   */
/* ============================= */

.rp-hero {
  position: relative;
  padding: 2.2rem 0 3.2rem;
  background: var(--hero-bg);
  color: var(--hero-fg);
  border-bottom: var(--bw) solid var(--ink);
}

.rp-hero-in {
  display: grid;
  gap: 2.4rem;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

@media (min-width: 900px) {

  .rp-hero-in {
    grid-template-columns: 1.05fr .95fr;
    gap: 3rem;
  }

}

/* ============================= */
/* TEXTO                         */
/* ============================= */

.rp-pill {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .3rem .8rem;
  background: #fff;
  border: 2px solid var(--ink);
  border-radius: var(--pill);
  font-size: .68rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  color: var(--ink);
}

.rp-pill-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--primary);
  border: 2px solid var(--ink);
}

.rp-hero-title {
  margin: 1rem 0 0;
  font-family: var(--font-title);
  font-size: clamp(2.8rem, 9vw, 5.4rem);
  font-weight: var(--title-weight);
  font-style: var(--title-style);
  line-height: .98;
  letter-spacing: var(--title-ls);
  text-transform: var(--title-case);
  color: var(--hero-fg);
}

.rp-hero-title span {
  display: block;
  width: fit-content;
}

.rp-hl {
  margin: .25rem 0;
  padding: 0 .18em;
  background: var(--accent);
  color: var(--ink);
  border: var(--bw) solid var(--ink);
  border-radius: calc(var(--radius-sm) / 2);
  box-shadow: var(--shadow-sm);
  transform: rotate(var(--hl-rot));
}

.rp-hero-sub {
  max-width: 460px;
  margin: 1.1rem 0 0;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--hero-fg);
}

.rp-hero-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.4rem;
  margin-top: 1.5rem;
}

.rp-btn-dark {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .8rem 1.6rem;
  background: var(--btn-bg);
  color: var(--btn-fg);
  border: var(--bw) solid var(--ink);
  border-radius: var(--pill);
  box-shadow: var(--btn-shadow);
  font-family: var(--font-body);
  font-size: .8rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  cursor: pointer;
  transition: transform .1s, box-shadow .1s;
}

.rp-btn-dark:hover {
  transform: translate(2px, 2px);
  box-shadow: none;
}

.rp-btn-dark:active {
  transform: translate(4px, 4px);
}

.rp-link-script {
  padding: 0;
  border: 0;
  background: transparent;
  font-family: var(--font-deco);
  font-size: calc(1.4rem * var(--deco-scale));
  color: var(--hero-fg);
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

.rp-note {
  display: flex;
  align-items: center;
  gap: .5rem;
  margin: 1.6rem 0 0;
  font-size: .75rem;
  font-weight: 500;
  color: var(--hero-fg);
}

.rp-note b {
  font-weight: 700;
}

.rp-note-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--ink);
}

/* ============================= */
/* SLIDER ENMARCADO              */
/* ============================= */

.rp-hero-media {
  display: flex;
  justify-content: center;
}

.rp-frame-wrap {
  position: relative;
  width: 100%;
  max-width: 520px;
  transform: rotate(var(--frame-rot));
}

.rp-frame {
  position: relative;
  overflow: hidden;
  background: #fff;
  border: calc(var(--bw) + 1px) solid var(--ink);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
}

.rp-slides {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  cursor: grab;
  user-select: none;
  outline: none;
  aspect-ratio: 4 / 3;
}

.rp-slides.dragging {
  cursor: grabbing;
}

.rp-slide {
  flex: 0 0 100%;
  min-width: 100%;
  scroll-snap-align: start;
}

.rp-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  pointer-events: none;
}

.rp-slide-empty {
  display: grid;
  place-items: center;
  background: var(--accent);
  font-size: 5rem;
}

/* flechas laterales */
.rp-arrow {
  position: absolute;
  top: 50%;
  z-index: 4;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-top: -20px;
  padding: 0;
  background: var(--accent);
  color: var(--ink);
  border: var(--bw) solid var(--ink);
  border-radius: var(--pill);
  box-shadow: var(--shadow-sm);
  font-size: .85rem;
  cursor: pointer;
  transition: transform .1s, box-shadow .1s, filter .15s;
}

.rp-arrow.prev {
  left: 10px;
}

.rp-arrow.next {
  right: 10px;
}

.rp-arrow:hover {
  filter: brightness(1.08);
}

.rp-arrow:active {
  transform: translate(2px, 2px);
  box-shadow: none;
}

@media (max-width: 520px) {

  .rp-arrow {
    width: 34px;
    height: 34px;
    margin-top: -17px;
  }

}

/* indicadores */
.rp-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12px;
  z-index: 4;
  display: flex;
  justify-content: center;
  gap: 6px;
  pointer-events: none;
}

.rp-dots button {
  width: 10px;
  height: 10px;
  padding: 0;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--ink);
  cursor: pointer;
  pointer-events: auto;
  transition: all .2s;
}

.rp-dots button.active {
  width: 24px;
  border-radius: var(--pill);
  background: var(--accent);
}

/* stickers */
.rp-sticker {
  position: absolute;
  z-index: 3;
  padding: .3rem .8rem;
  border: var(--bw) solid var(--ink);
  border-radius: var(--pill);
  font-size: .7rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  white-space: nowrap;
}

.rp-sticker-top {
  top: -14px;
  right: 14px;
  background: var(--accent);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
  transform: rotate(6deg);
}

.rp-sticker-bottom {
  left: 14px;
  bottom: -14px;
  background: var(--ink);
  color: var(--bg);
  transform: rotate(-3deg);
}

/* círculo decorativo */
.rp-orb {
  position: absolute;
  right: 22px;
  bottom: 18px;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: var(--secondary);
  border: var(--bw) solid var(--ink);
}

@media (max-width: 899px) {

  .rp-orb {
    display: none;
  }

}
</style>