<template>
  <div>

    <!-- ENCABEZADO -->
    <div class="rp-head">
      <span class="rp-script">mira quién vende</span>
      <h2 class="rp-title">Nuestros <span class="rp-mark">negocios.</span></h2>
    </div>

    <div v-if="negocios.length" class="rp-grid">

      <article v-for="(n, index) in negocios" :ref="el => cardsRef[index] = el" :key="n.neg_id" class="rp-card"
        :style="{ '--card': colorDe(index) }">

        <!-- LOGO -->
        <div class="rp-card-photo">

          <img :src="n.img_logo

            ||

            'https://barsi-img.b-cdn.net/recursos/sg3f.png'

            " :alt="n.nombre" loading="lazy" />

          <span class="rp-card-icon">{{ n.icono || '🏪' }}</span>

        </div>

        <!-- NOMBRE -->
        <h3 class="rp-card-name">
          {{ n.nombre }}
        </h3>

        <!-- INFO -->
        <p class="rp-card-meta">
          Puesto {{ n.puesto }}
        </p>

        <!-- BOTON -->
        <router-link :to="`/CV2K_negocio/${n.neg_id}`

          +

          `?titulo=${encodeURIComponent(n.nombre)}`

          " class="rp-card-btn">

          Entrar <i class="fa fa-arrow-right"></i>

        </router-link>

      </article>

    </div>

    <!-- EMPTY -->
    <div v-else class="
  w-full

  flex
  items-start
  justify-center
  pb-10
">

      <EmptyLetter titulo="Disponible" texto="Sé el primero en esta categoría ✨" />

    </div>

  </div>


</template>

<script setup>
import { ref, onMounted, watchEffect } from 'vue'
import { usePrincipal } from '../../../services/usePrincipal'
import { categoriaSeleccionada } from '../../../services/useCategoria'
import EmptyLetter
  from '../../../components/layout/EmptyLetter.vue'
import gsap from 'gsap'

const negocios = ref([])
const allNegocios = ref([])
const cardsRef = ref([])
const q = usePrincipal()

/* Color de cada tarjeta (rota entre las 4 variables del tema) */
const COLORES = [
  'var(--c1)',
  'var(--c2)',
  'var(--c3)',
  'var(--c4)'
]

function colorDe(i) {
  return COLORES[i % COLORES.length]
}

// 🔥 CARGA DATA
if (q.data) {

  watchEffect(() => {
    if (q.data.value) {
      allNegocios.value = q.data.value.negocios
      negocios.value = allNegocios.value
    }
  })

} else {

  // 🔥 cargar si NO hay Vue Query
  onMounted(async () => {
    if (!q.data) {
      const data = await q.refetch()

      allNegocios.value = data.negocios
      negocios.value = data.negocios
    }
  })

}

// 🔥 FILTRO POR CATEGORIA
watchEffect(() => {

  if (!categoriaSeleccionada.value) {
    negocios.value = allNegocios.value
    return
  }

  negocios.value = allNegocios.value.filter(n =>
    n.rubros?.some(

      r =>

        String(r.rubro_id)

        ===

        String(
          categoriaSeleccionada.value.rubro_id
        )

    )
  )

})

/* =========================================
   🔥 GSAP ENTRADA
========================================= */

watchEffect(() => {

  if (!negocios.value.length) {
    return
  }

  requestAnimationFrame(() => {

    gsap.fromTo(

      cardsRef.value.filter(Boolean),

      {

        opacity: 0,

        y: 80,

        scale: 0.92

      },

      {

        opacity: 1,

        y: 0,

        scale: 1,

        duration: 0.7,

        stagger: 0.08,

        ease: 'power3.out',

        /* para que el hover de CSS siga funcionando */
        clearProps: 'transform,opacity'

      }

    )

  })

})
</script>

<style scoped>
.rp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.2rem;
}

@media (min-width: 640px) {
  .rp-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 900px) {
  .rp-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1.5rem;
  }
}

/* ============================= */
/* TARJETA                       */
/* ============================= */

.rp-card {
  display: flex;
  flex-direction: column;
  padding: .75rem;
  background: var(--card);
  border: var(--bw) solid var(--ink);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  transition: transform .15s, box-shadow .15s;
}

.rp-card:hover {
  transform: translate(-2px, -2px);
  box-shadow: var(--shadow-lg);
}

.rp-card-photo {
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  background: #fff;
  border: var(--bw) solid var(--ink);
  border-radius: var(--radius-sm);
}

.rp-card-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.rp-card-icon {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  background: #fff;
  border: 2px solid var(--ink);
  border-radius: 50%;
  font-size: .8rem;
}

.rp-card-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.2em;
  margin: .7rem 0 .15rem;
  font-family: var(--font-title);
  font-size: .95rem;
  font-weight: var(--title-weight);
  font-style: var(--title-style);
  line-height: 1.1;
  letter-spacing: var(--title-ls);
  text-transform: var(--title-case);
  color: var(--ink);
}

.rp-card-meta {
  margin: 0 0 .7rem;
  font-size: .72rem;
  font-weight: 700;
  color: var(--ink);
  opacity: .75;
}

.rp-card-btn {
  display: block;
  margin-top: auto;
  padding: .45rem .8rem;
  background: var(--btn-bg);
  color: var(--btn-fg);
  border: 2px solid var(--ink);
  border-radius: var(--pill);
  font-size: .7rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  text-align: center;
  text-decoration: none;
  transition: background .15s, color .15s;
}

.rp-card-btn:hover {
  background: #fff;
  color: var(--ink);
}
</style>