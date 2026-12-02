<template>

  <div class="detalle-card relative -mt-16 mx-auto max-w-md p-5">

    <div class="relative">

      <div class="btn-fav absolute top-0 right-0 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
        @click.stop="onFavoritoClick($event)">
        <i class="fa fa-heart text-sm"></i>
      </div>

      <h2 class="detalle-title text-lg pr-12 leading-tight min-h-[44px]">
        {{ producto?.name || 'Cargando...' }}
      </h2>

      <div v-if="categoriasDelProducto.length" class="flex flex-wrap gap-2 mt-1">
        <button v-for="cat in categoriasDelProducto" :key="cat.category_id" @click="irACategoria(cat)"
          class="chip-cat text-xs px-2.5 py-0.5 rounded-full font-medium transition active:scale-95 select-none">
          📁 <span class="capitalize">{{ cat.name }}</span>
        </button>
      </div>

    </div>

    <DetalleRating />

    <div class="precio-base mt-3 font-semibold text-lg">
      S/ {{ producto?.price || '--' }}
    </div>

    <DetalleCounter ref="counterRef" />

    <div class="calculo mt-4 text-center font-semibold">

      S/

      {{
        precioActual.toFixed(2)
      }}

      ×

      {{

        counterRef?.qty || 1

      }}

      =

      <span class="calculo-total">

        S/{{ total }}

      </span>

    </div>

    <div v-if="producto?.precio_volumen?.length" class="vol-box mt-4 text-left rounded-xl p-3 text-xs">

      <div class="vol-title font-semibold mb-2">

        💰 Precios por volumen

      </div>

      <div v-for="r in producto.precio_volumen" :key="r.cantidad_desde" class="flex justify-between py-1">

        <span>

          {{ r.nombre_rango }}

          <span class="vol-desde">

            (

            {{ r.cantidad_desde }}

            und.

            )

          </span>

        </span>

        <span class="vol-precio font-semibold">

          S/

          {{

            Number(
              r.precio_unitario_calculado
            ).toFixed(2)

          }}

        </span>

      </div>

    </div>

    <div class="mt-4">

      <div class="desc-label text-xs font-bold uppercase tracking-wide mb-1">
        Descripción
      </div>

      <p class="desc-text text-sm leading-relaxed">
        {{
          producto?.description
          ||
          'Producto seleccionado del catálogo'
        }}
      </p>

    </div>

    <div v-if="variantesOpciones.length > 0" class="var-box mt-4 overflow-hidden shadow-sm">

      <div class="var-head px-4 py-3">

        <div class="text-sm font-black tracking-wide">
          ✨ Opciones disponibles
        </div>

        <div class="text-xs opacity-90">
          Selecciona:
          {{
            variantesData.atributo || 'Variante'
          }}
        </div>

      </div>

      <div class="p-3 space-y-2">

        <button v-for="(op, index) in variantesOpciones" :key="index" type="button"
          class="opt-btn relative w-full flex items-center px-3 py-3 text-left active:scale-[0.98] transition overflow-hidden"
          :class="{ 'opt-selected': varianteSeleccionada === op }" @click="seleccionarVariante(op)">

          <div v-if="varianteSeleccionada === op" class="pl-2 pr-3 flex items-center justify-center shrink-0">
            <i class="fa fa-check-circle opt-check text-2xl drop-shadow-sm"></i>
          </div>

          <div class="font-bold text-sm flex-1">
            {{ op.valor }}
          </div>

        </button>

      </div>

    </div>

    <button v-if="Number(producto?.stock) > 0"
      class="btn-pedir mt-6 w-full py-3 rounded-full font-semibold shadow-lg active:scale-95 hover:scale-[1.01] transition"
      @click="onPedirAhora($event)">
      Pedir ahora
    </button>

    <div v-else class="agotado mt-6 w-full py-3 rounded-full text-center font-bold tracking-wider">

      ✦ PRODUCTO AGOTADO ✦

    </div>

  </div>
  <GsapConfetti ref="confettiRef" />
</template>

<script setup>
import { ref, computed } from 'vue'
import { gsap } from 'gsap'
import GsapConfetti from '../../../../../components/layout/GsapConfetti.vue'
import { useUsuario } from '../../../../../services/usuarioService.js'
import { useTienda } from '../../../../../services/useTienda.js'
import DetalleRating from './DetalleRating.vue'
import DetalleCounter from './DetalleCounter.vue'
import { useAnonimo } from '../../../../../services/anonimoService.js'
import { useRouter } from 'vue-router'

const confettiRef = ref(null)
const counterRef = ref(null)

const router = useRouter()
const { data: tiendaData } = useTienda()

const { usuario } = useUsuario()
const user = computed(() => usuario.value?.user || null)

const varianteSeleccionada = ref(null)

const props = defineProps({
  producto: Object
})

// Busca dinámicamente las categorías cruzando los datos de la tienda
const categoriasDelProducto = computed(() => {
  if (!props.producto?.product_id || !tiendaData.value?.categorias) return []

  return tiendaData.value.categorias.filter(cat => {
    return Array.isArray(cat.productos) && cat.productos.some(p => Number(p.product_id) === Number(props.producto.product_id))
  })
})

const variantesData = computed(() => {
  if (
    props.producto?.variantes &&
    typeof props.producto.variantes === 'object'
  ) {
    return props.producto.variantes
  }

  if (props.producto?.variantes_json) {
    try {
      return JSON.parse(props.producto.variantes_json)
    } catch (e) {
      return { atributo: '', opciones: [] }
    }
  }

  return { atributo: '', opciones: [] }
})

const variantesOpciones = computed(() => {
  return Array.isArray(variantesData.value?.opciones)
    ? variantesData.value.opciones
    : []
})

const emit = defineEmits(['toast', 'update:variante'])
const neg_id = computed(() => user.value?.neg_id || 0)

const { addProducto } = useAnonimo()

/*
  El clon se agrega dentro de .tn-page (no en body) para que conserve
  las variables CSS del tema durante la animación.
*/
function flyToTarget(e, targetId) {
  const card = e.target.closest('.detalle-card')
  const target = document.getElementById(targetId)

  if (!card || !target) return

  const host = card.closest('.tn-page') || document.body

  const clone = card.cloneNode(true)
  const rect = card.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()

  Object.assign(clone.style, {
    position: 'fixed',
    top: rect.top + 'px',
    left: rect.left + 'px',
    width: rect.width + 'px',
    margin: '0',
    zIndex: 9999,
    pointerEvents: 'none'
  })

  host.appendChild(clone)

  gsap.to(clone, {
    x: targetRect.left - rect.left,
    y: targetRect.top - rect.top,
    scale: 0.2,
    opacity: 0.5,
    duration: 0.7,
    ease: 'power2.inOut',
    onComplete: () => clone.remove()
  })
}

const precioActual = computed(() => {
  const cantidad = Number(counterRef.value?.qty || 1)
  const lista = props.producto?.precio_volumen || []
  let precio = Number(props.producto?.price || 0)

  lista.forEach(r => {
    if (cantidad >= Number(r.cantidad_desde)) {
      precio = Number(r.precio_unitario_calculado)
    }
  })

  return precio
})

const total = computed(() => {
  const cantidad = Number(counterRef.value?.qty || 1)
  return (precioActual.value * cantidad).toFixed(2)
})

function irACategoria(cat) {
  router.push(`/MmZU_productos_categoria/${cat.category_id}`)
}

async function onFavoritoClick(e) {
  flyToTarget(e, 'icon-heart-header')
  const usu_id = user.value?.usu_id

  if (!usu_id) {
    emit('toast', { text: 'Debes iniciar sesión ❌', type: 'error' })
    return
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_PUBLIC_URL_BASE}/DzCy/agregarFavorito`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usu_id: usu_id,
          product_id: props.producto.product_id
        })
      }
    )

    const data = await res.json()

    if (data.status === 'ok') {
      emit('toast', { text: data.msg || 'Agregado a favoritos ❤️', type: 'success' })
    } else {
      emit('toast', { text: data.msg || 'Error al guardar ❌', type: 'error' })
    }
  } catch (err) {
    emit('toast', { text: 'Error de conexión ❌', type: 'error' })
  }
}

function seleccionarVariante(op) {
  varianteSeleccionada.value = op
  emit('update:variante', op) // 🔥 Envía la variante seleccionada al componente padre
}

async function onPedirAhora(e) {
  if (variantesOpciones.value.length > 0 && !varianteSeleccionada.value) {
    emit('toast', { text: 'Debes seleccionar una opción disponible ❌', type: 'error' })
    return
  }

  const usu_id = user.value?.usu_id
  const negocio_id = props.producto?.neg_id

  /* =========================================
       🔥 USUARIO ANÓNIMO
  ========================================= */
  if (!usu_id) {
    addProducto({
      product_id: props.producto.product_id,
      nombre: props.producto.name,
      variante: varianteSeleccionada.value,
      precio: precioActual.value,
      cantidad: counterRef.value?.qty || 1,
      img: props.producto?.imagenes?.find(x => Number(x.orden) === 1)?.img ||
        props.producto?.imagenes?.[0]?.img || '',
      neg_id: negocio_id
    })

    flyToTarget(e, 'icon-carrito-header')
    emit('toast', { text: 'Agregado al carrito 🛒', type: 'success' })
    confettiRef.value?.show()
    return
  }

  /* =========================================
       🔥 VALIDACIÓN LOGUEADO
  ========================================= */
  if (!negocio_id) {
    emit('toast', { text: 'Negocio inválido ❌', type: 'error' })
    return
  }

  /* =========================================
       🔥 USUARIO LOGUEADO
  ========================================= */
  try {
    const res = await fetch(
      `${import.meta.env.VITE_PUBLIC_URL_BASE}/M0Jk/carritoCompras`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usu_id: usu_id,
          neg_id: negocio_id,
          product_id: props.producto.product_id,
          cantidad: counterRef.value?.qty || 1,
          fecha_entrega: null
        })
      }
    )

    const data = await res.json()

    if (data.status === 'ok') {
      flyToTarget(e, 'icon-carrito-header')
      emit('toast', { text: 'Agregado al carrito 🛒', type: 'success' })
      confettiRef.value?.show()
    } else {
      emit('toast', { text: data.msg || 'Error al agregar ❌', type: 'error' })
    }
  } catch (err) {
    emit('toast', { text: 'Error de conexión ❌', type: 'error' })
  }
}
</script>

<style scoped>
.detalle-card {
  /* variables internas derivadas del tema */
  --cb: var(--card-bg, color-mix(in srgb, var(--bg) 30%, #fff));
  --ok: var(--total-color, var(--primary));

  background: var(--cb);
  color: var(--text);
  border: 2px solid var(--line);
  border-radius: var(--radius, 24px);
  box-shadow: var(--shadow);
  font-family: var(--font-body, inherit);
}

.detalle-card button {
  font-family: inherit;
}

.detalle-title {
  color: var(--title-color, var(--primary));
  font-family: var(--font-title, inherit);
  font-weight: var(--title-weight, 600);
}

.btn-fav {
  background: var(--primary);
  color: var(--on-primary, #fff);
  box-shadow: var(--shadow);
  border: 2px solid var(--cb);
}

.chip-cat {
  background: var(--secondary);
  color: var(--text);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--text) 18%, transparent);
}

.precio-base {
  color: var(--title-color, var(--primary));
  font-family: var(--font-title, inherit);
}

.calculo {
  color: var(--text);
}

.calculo-total {
  color: var(--ok);
}

.vol-box {
  background: var(--soft);
  border: 1px solid var(--line);
  color: var(--text);
}

.vol-title {
  color: var(--title-color, var(--primary));
  font-family: var(--font-title, inherit);
}

.vol-desde {
  color: var(--ink-soft);
}

.vol-precio {
  color: var(--ok);
}

.desc-label {
  color: var(--secondary-ink);
}

.desc-text {
  color: var(--ink-soft);
}

.var-box {
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: linear-gradient(135deg, var(--soft), var(--cb));
}

.var-head {
  background: linear-gradient(90deg,
      var(--primary),
      color-mix(in srgb, var(--primary) 65%, var(--secondary)));
  color: var(--on-primary, #fff);
}

.opt-btn {
  background: var(--cb);
  border: 1px solid var(--line);
  border-radius: .75rem;
  color: var(--text);
}

.opt-btn.opt-selected {
  border-color: var(--ok);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ok) 28%, transparent);
}

.opt-check {
  color: var(--ok);
}

.btn-pedir {
  background: var(--primary);
  color: var(--on-primary, #fff);
  font-family: var(--font-title, inherit);
}

.agotado {
  background: var(--soft);
  border: 1px dashed var(--line);
  color: var(--secondary-ink);
}
</style>