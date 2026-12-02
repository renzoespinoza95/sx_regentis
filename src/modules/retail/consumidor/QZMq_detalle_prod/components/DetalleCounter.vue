<template>
  <div class="flex items-center justify-center gap-3 mt-4">

    <button class="counter-btn w-8 h-8 rounded-lg flex items-center justify-center shadow" @click="decrement">
      -
    </button>

    <span class="counter-qty font-medium">
      {{ qty }}
    </span>

    <button class="counter-btn w-8 h-8 rounded-lg flex items-center justify-center shadow" @click="increment">
      +
    </button>

  </div>
</template>

<script setup>
import { ref } from 'vue'

const qty = ref(1)

defineExpose({ qty })

function increment() {
  qty.value++
}

function decrement() {
  if (qty.value > 1) qty.value--
}
</script>

<style scoped>
.counter-btn {
  background: var(--primary);
  color: var(--on-primary, #fff);
  font-family: inherit;
  transition: transform .15s;
}

.counter-btn:active {
  transform: scale(.92);
}

.counter-qty {
  color: var(--text);
  min-width: 1.5rem;
  text-align: center;
  font-family: var(--font-title, inherit);
}
</style>