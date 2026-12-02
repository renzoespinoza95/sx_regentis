<template>

    <div class="product-card bg-white rounded-2xl shadow-md overflow-hidden h-[250px] flex flex-col" @click="irDetalle">

        <div class="relative bg-gray-50 flex items-center justify-center h-28 p-1">

            <img :src="producto.imagenes?.find(
                x => Number(x.orden) === 1
            )?.img
                ||
                producto.imagenes?.[0]?.img
                ||
                'https://barsi-img.b-cdn.net/recursos/6qz5.png'
                " class="max-w-full max-h-full object-contain" />

            <div class="pc-heart absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow cursor-pointer z-10"
                @click.stop="onFavoritoClick($event)">
                <i class="fa fa-heart text-xs"></i>
            </div>

        </div>

        <div class="p-1">

            <div class="pc-name text-sm font-semibold line-clamp-2 leading-tight h-[36px]">
                {{ producto.name }}
            </div>

            <div class="flex items-center text-xs mt-1">
                <span class="pc-star">★ 5</span>
                <span class="pc-stock ml-1">
                    | Stock: {{ Number(producto.stock || 0) }}
                </span>
            </div>

            <div class="flex items-center gap-2 mt-2">
                <span class="pc-price font-bold">
                    S/{{ producto.price }}
                </span>
            </div>

        </div>

        <div class="px-3 pb-3">

            <button v-if="Number(producto.stock) > 0"
                class="pc-btn w-full py-2 rounded-xl text-sm font-semibold shadow-md hover:scale-[1.02] active:scale-95 transition"
                @click.stop="abrirCantidadDialog">
                Agregar
            </button>

            <div v-else
                class="w-full py-2 rounded-xl text-sm font-bold text-center border border-red-200 bg-gradient-to-r from-red-50 to-red-100 text-red-500 shadow-inner tracking-wide">
                ✦ AGOTADO ✦
            </div>

            <CantidadProductoDialog ref="cantidadDialogRef" @confirm="onConfirmCantidad" />

        </div>

    </div>

</template>

<script setup>
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'
import { useUsuario } from '../../../../../services/usuarioService.js'
import { computed, ref } from 'vue'
import CantidadProductoDialog from '../../../../../components/layout/CantidadProductoDialog.vue'
import { useAnonimo } from '../../../../../services/anonimoService.js'

const router = useRouter()

const props = defineProps({
    producto: Object,
    neg_id: Number
})

const { usuario } = useUsuario()
const { addProducto } = useAnonimo()

const user = computed(() => usuario.value?.user || null)
const cantidadDialogRef = ref(null)

const emit = defineEmits(['toast', 'confetti'])

function abrirCantidadDialog() {
    cantidadDialogRef.value?.open(props.producto)
}

function flyToTarget(e, targetId) {
    const card = e.target.closest('.product-card')
    const target = document.getElementById(targetId)

    if (!card || !target) {
        emit('toast', {
            text: 'No se pudo agregar ❌',
            type: 'error'
        })
        return
    }

    /* El clon va dentro de .tn-page (no en body) para conservar
       los colores del tema durante la animación */
    const host = card.closest('.tn-page') || document.body

    const clone = card.cloneNode(true)
    const rect = card.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()

    Object.assign(clone.style, {
        position: 'fixed',
        top: rect.top + 'px',
        left: rect.left + 'px',
        width: rect.width + 'px',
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
        onComplete: () => {
            clone.remove()
        }
    })
}

async function onConfirmCantidad(payload) {
    const e = {
        target: document.querySelector('.product-card')
    }

    const cantidad = payload.cantidad
    const usu_id = user.value?.usu_id
    const neg_id = props.neg_id

    /* =====================================
        🔥 ANÓNIMO
    ===================================== */
    if (!usu_id) {
        addProducto({
            product_id: props.producto.product_id,
            nombre: props.producto.name,
            precio: props.producto.price,
            cantidad: cantidad,
            img: props.producto.imagenes?.find(x => Number(x.orden) === 1)?.img ||
                props.producto.imagenes?.[0]?.img || '',
            neg_id: neg_id
        })

        flyToTarget(e, 'icon-carrito-header')
        emit('toast', { text: 'Agregado al carrito 🛒', type: 'success' })
        emit('confetti')
        return
    }

    /* =====================================
        🔥 VALIDAR NEGOCIO
    ===================================== */
    if (!neg_id) {
        emit('toast', { text: 'Error: neg_id no disponible ❌', type: 'error' })
        return
    }

    /* =====================================
        🔥 USUARIO LOGUEADO
    ===================================== */
    try {
        const res = await fetch(
            `${import.meta.env.VITE_PUBLIC_URL_BASE}/M0Jk/carritoCompras`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    usu_id: usu_id,
                    neg_id: neg_id,
                    product_id: props.producto.product_id,
                    cantidad: cantidad,
                    fecha_entrega: null
                })
            }
        )

        const data = await res.json()

        if (data.status === 'ok') {
            flyToTarget(e, 'icon-carrito-header')
            emit('toast', {
                text: data.msg === 'actualizado' ? 'Cantidad actualizada 🛒' : 'Agregado al carrito 🛒',
                type: 'success'
            })
            emit('confetti')
        } else {
            emit('toast', { text: data.msg || 'Error al agregar ❌', type: 'error' })
        }
    } catch (err) {
        emit('toast', { text: 'Error de conexión ❌', type: 'error' })
    }
}

function irDetalle() {
    router.push(`/QZMq_detalle_prod/${props.producto.product_id}`)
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
</script>

<style scoped>
/*
 * Solo colores: toman el tema si existe (variables del base_css/estilo_css)
 * y, si no hay tema, conservan los colores originales.
 */
.pc-name {
    color: var(--text, #1f2937);
}

.pc-star {
    color: var(--secondary, #facc15);
}

.pc-stock {
    color: var(--ink-soft, #9ca3af);
}

.pc-price {
    color: var(--primary, #f97316);
}

.pc-heart {
    background: var(--primary, #FD7635);
    color: var(--on-primary, #fff);
}

.pc-btn {
    background: var(--primary, #FD7635);
    color: var(--on-primary, #fff);
}
</style>