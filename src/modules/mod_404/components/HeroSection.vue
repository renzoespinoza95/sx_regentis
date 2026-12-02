<template>

    <div class="rp404-text">

        <span class="rp404-tag">
            <i class="rp404-dot"></i>
            Tiendas virtuales para tu negocio 🚀
        </span>

        <h1 class="rp404-title">
            <span>Tu negocio</span>
            <span>merece su propia</span>
            <span class="rp404-hl">tienda virtual</span>
        </h1>

        <p class="rp404-lead animate-fade">
            🍊 ¿Tú también quieres una tienda virtual?
        </p>

        <p class="rp404-sub animate-fade-delay">
            Lleva tu negocio, restaurante, farmacia o emprendimiento a otro nivel con una tienda virtual moderna,
            rápida y profesional ✨
        </p>

        <p class="rp404-sub2 animate-fade-delay2">
            Consulta sin compromiso y obtén tu tienda virtual al instante 📲
        </p>

        <div class="rp404-cta">

            <WhatsappButton />

            <router-link to="/principal" class="rp404-link">
                o mira el mercado →
            </router-link>

        </div>

    </div>

</template>

<script setup>

import WhatsappButton from './WhatsappButton.vue'

</script>

<style scoped>
.rp404-tag {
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

.rp404-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--primary);
    border: 2px solid var(--ink);
}

.rp404-title {
    margin: 1rem 0 0;
    font-family: var(--font-title);
    font-size: clamp(2.1rem, 7vw, 4.4rem);
    font-weight: var(--title-weight);
    font-style: var(--title-style);
    line-height: .98;
    letter-spacing: var(--title-ls);
    text-transform: var(--title-case);
    color: var(--hero-fg);
}

.rp404-title span {
    display: block;
    width: fit-content;
    max-width: 100%;
}

.rp404-hl {
    margin: .25rem 0;
    padding: 0 .18em;
    background: var(--accent);
    color: var(--ink);
    border: var(--bw) solid var(--ink);
    border-radius: calc(var(--radius-sm) / 2);
    box-shadow: var(--shadow-sm);
    transform: rotate(var(--hl-rot));
}

.rp404-lead {
    max-width: 520px;
    margin: 1.2rem 0 0;
    font-size: 1.05rem;
    font-weight: 700;
    line-height: 1.4;
    color: var(--hero-fg);
}

.rp404-sub,
.rp404-sub2 {
    max-width: 520px;
    margin: .8rem 0 0;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.5;
    color: var(--hero-fg);
}

.rp404-cta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.4rem;
    margin-top: 1.6rem;
}

.rp404-link {
    font-family: var(--font-deco);
    font-size: calc(1.4rem * var(--deco-scale));
    color: var(--hero-fg);
    text-decoration: underline;
    text-underline-offset: 4px;
}

/* ============================= */
/* ENTRADA                       */
/* ============================= */

@keyframes rp404FadeInUp {

    from {

        opacity: 0;
        transform: translateY(20px);

    }

    to {

        opacity: 1;
        transform: translateY(0);

    }

}

.animate-fade {

    animation: rp404FadeInUp .7s ease forwards;

}

.animate-fade-delay {

    opacity: 0;
    animation: rp404FadeInUp .7s ease forwards;
    animation-delay: .25s;

}

.animate-fade-delay2 {

    opacity: 0;
    animation: rp404FadeInUp .7s ease forwards;
    animation-delay: .5s;

}
</style>