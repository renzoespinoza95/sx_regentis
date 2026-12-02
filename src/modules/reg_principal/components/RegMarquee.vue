<template>

    <div class="rp-marquee" aria-label="Anuncios">

        <div class="rp-track">

            <span v-for="(t, i) in loop" :key="i">

                {{ t }}

                <i class="rp-star">✦</i>

            </span>

        </div>

    </div>

</template>

<script setup>

import { computed } from 'vue'

const ITEMS = [
    'Negocios locales',
    'Paga con Yape o Plin',
    'Pide por WhatsApp',
    'Compra fácil y rápido'
]

/* Cada mitad es idéntica => el bucle no da saltos */
const loop = computed(() => {

    const base = Array.from(
        { length: 3 },
        () => ITEMS
    ).flat()

    return [...base, ...base]

})

</script>

<style scoped>
.rp-marquee {
    overflow: hidden;
    white-space: nowrap;
    padding: .7rem 0;
    background: var(--marquee-bg);
    color: var(--marquee-fg);
    border-bottom: var(--bw) solid var(--ink);
}

.rp-track {
    display: inline-flex;
    width: max-content;
    animation: rp-marq 34s linear infinite;
}

.rp-track:hover {
    animation-play-state: paused;
}

.rp-track span {
    padding: 0 1.4rem;
    font-size: .75rem;
    font-weight: 700;
    letter-spacing: var(--label-ls);
    text-transform: var(--label-case);
}

.rp-star {
    margin-left: 1.4rem;
    font-style: normal;
    color: var(--primary);
}

@keyframes rp-marq {
    to {
        transform: translateX(-50%);
    }
}

@media (prefers-reduced-motion: reduce) {

    .rp-track {
        animation: none;
    }

}
</style>