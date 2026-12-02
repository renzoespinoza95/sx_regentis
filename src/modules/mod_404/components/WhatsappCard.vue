<template>

    <div class="wa-card">

        <div class="wa-icon">
            <i class="fa fa-whatsapp"></i>
        </div>

        <div class="wa-info">

            <p class="wa-label">
                WhatsApp
            </p>

            <p class="wa-num">
                988 689 682
            </p>

        </div>

        <WhatsappButton class="wa-go" />

    </div>

</template>

<script setup>

import WhatsappButton from './WhatsappButton.vue'

</script>

<style scoped>
.wa-card {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.2rem;
    padding: 1.2rem 1.4rem;
    background: var(--c4);
    border: var(--bw) solid var(--ink);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
}

.wa-icon {
    display: grid;
    flex: 0 0 52px;
    place-items: center;
    width: 52px;
    height: 52px;
    background: #25D366;
    color: var(--ink);
    border: var(--bw) solid var(--ink);
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
    font-size: 1.6rem;
}

.wa-label {
    margin: 0;
    font-size: .75rem;
    font-weight: 700;
    letter-spacing: var(--label-ls);
    text-transform: var(--label-case);
    color: var(--ink);
    opacity: .75;
}

.wa-num {
    margin: 0;
    font-family: var(--font-title);
    font-size: clamp(1.5rem, 5vw, 2.2rem);
    font-weight: var(--title-weight);
    font-style: var(--title-style);
    line-height: 1.1;
    letter-spacing: var(--title-ls);
    color: var(--ink);
}

.wa-go {
    margin-left: auto;
}

@media (max-width: 560px) {

    .wa-go {
        margin-left: 0;
    }

}
</style>