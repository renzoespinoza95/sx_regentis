<template>

    <section class="rp-stats">

        <div class="rp-container">

            <div class="rp-stats-grid">

                <div v-for="s in stats" :key="s.label" class="rp-stat">

                    <div class="rp-stat-value">{{ s.value }}</div>

                    <div class="rp-stat-label">{{ s.label }}</div>

                </div>

            </div>

        </div>

    </section>

</template>

<script setup>

import { computed, onMounted, ref } from 'vue'
import { usePrincipal } from '../../../services/usePrincipal'

const q = usePrincipal()

const dataLocal = ref(null)

/* Sin Vue Query: se carga con refetch */
if (!q.data) {

    onMounted(async () => {
        dataLocal.value = await q.refetch()
    })

}

const fuente = computed(() => {

    return q.data?.value
        || dataLocal.value
        || {}

})

const stats = computed(() => [

    {
        value: `${fuente.value.negocios?.length || 0}+`,
        label: 'Negocios'
    },

    {
        value: fuente.value.rubros?.length || 0,
        label: 'Rubros'
    },

    {
        value: 'Yape',
        label: 'y Plin'
    },

    {
        value: 'WhatsApp',
        label: 'Pedidos directos'
    }

])

</script>

<style scoped>
.rp-stats {
    padding: 1.6rem 0;
    background: var(--stats-bg);
    border-bottom: var(--bw) solid var(--ink);
}

.rp-stats-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
}

@media (min-width: 700px) {

    .rp-stats-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

}

.rp-stat {
    padding: .8rem .6rem;
    text-align: center;
    background: var(--bg);
    border: var(--bw) solid var(--ink);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-sm);
}

.rp-stat-value {
    font-family: var(--font-title);
    font-size: clamp(1.3rem, 4vw, 1.9rem);
    font-weight: var(--title-weight);
    font-style: var(--title-style);
    line-height: 1.1;
    letter-spacing: var(--title-ls);
    text-transform: var(--title-case);
    color: var(--ink);
}

.rp-stat-label {
    margin-top: .15rem;
    font-size: .65rem;
    font-weight: 700;
    letter-spacing: var(--label-ls);
    text-transform: var(--label-case);
    color: var(--ink);
    opacity: .8;
}
</style>