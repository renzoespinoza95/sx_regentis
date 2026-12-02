<template>
  <div class="flex gap-2.5 flex-wrap">

    <!-- TODOS -->
    <span :class="['rp-cat', { active: !categoriaSeleccionada }]" @click="seleccionar(null)">
      ✨ Todos
    </span>

    <span v-for="cat in categorias" :key="cat.rubro_id" @click="seleccionar(cat)"
      :class="['rp-cat', { active: categoriaSeleccionada?.rubro_id === cat.rubro_id }]">

      {{ cat.icono || '❔' }}
      {{ cat.nombre }}

    </span>

  </div>
</template>
<script setup>

import {
  computed
}
  from 'vue'

import {
  categoriaSeleccionada
}
  from '../../../services/useCategoria'

import {
  usePrincipal
}
  from '../../../services/usePrincipal'

const q =
  usePrincipal()

/* =========================================
🔥 CATEGORIAS
========================================= */

const categorias =
  computed(() => {

    return (

      q.data?.value?.rubros

      ||

      []

    )

  })

/* =========================================
🔥 CLICK (null = quitar el filtro)
========================================= */

function seleccionar(cat) {

  categoriaSeleccionada.value =
    cat

}

</script>

<style scoped>
.rp-cat {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  padding: .4rem .95rem;
  background: #fff;
  color: var(--ink);
  border: var(--bw) solid var(--ink);
  border-radius: var(--pill);
  box-shadow: var(--shadow-sm);
  font-size: .82rem;
  font-weight: 700;
  letter-spacing: var(--label-ls);
  text-transform: var(--label-case);
  cursor: pointer;
  user-select: none;
  transition: transform .1s, box-shadow .1s, background .15s;
}

.rp-cat:hover {
  background: color-mix(in srgb, var(--chip-active) 40%, #fff);
}

.rp-cat:active {
  transform: translate(2px, 2px);
  box-shadow: none;
}

.rp-cat.active {
  background: var(--chip-active);
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 var(--ink);
}
</style>