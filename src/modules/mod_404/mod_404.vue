<template>

    <div class="rp-page min-h-screen pt-[66px]" :class="{ 'tienda-theme': temaActivo }">

        <!-- NAVBAR (el mismo de reg_principal) -->
        <RegHeader />

        <!-- HERO -->
        <section class="rp404-hero">

            <div class="rp404-in">

                <!-- texto -->
                <HeroSection />

                <!-- logo enmarcado -->
                <LottieHero />

            </div>

            <!-- círculo decorativo -->
            <div class="rp404-orb"></div>

        </section>

        <!-- FRANJA -->
        <RegMarquee />

        <!-- WHATSAPP -->
        <section class="rp-sec">

            <div class="rp-container">

                <div class="rp-head">
                    <span class="rp-script">escríbenos</span>
                    <h2 class="rp-title">Consulta <span class="rp-mark">sin compromiso.</span></h2>
                </div>

                <WhatsappCard />

            </div>

        </section>

    </div>

</template>

<script setup>

import '../../styles/rp-design.css'

import LottieHero from './components/LottieHero.vue'
import HeroSection from './components/HeroSection.vue'
import WhatsappCard from './components/WhatsappCard.vue'

import RegHeader from '../reg_principal/components/RegHeader.vue'
import RegMarquee from '../reg_principal/components/RegMarquee.vue'

import { usarTemaPagina } from '../../services/useTemaMercado.js'

/* 🎨 Tema del mercado (VITE_PUBLIC_MERCADO_TEMA_ID) */
const { temaActivo } = usarTemaPagina()

</script>

<style scoped>
/* ============================= */
/* HERO (fondo = --hero-bg)      */
/* ============================= */

.rp404-hero {
    position: relative;
    padding: 2.2rem 0 3.2rem;
    background: var(--hero-bg);
    color: var(--hero-fg);
    border-bottom: var(--bw) solid var(--ink);
}

.rp404-in {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 2.6rem;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

@media (min-width: 900px) {

    .rp404-in {
        grid-template-columns: 1.1fr .9fr;
        gap: 3rem;
    }

}

/* círculo decorativo */
.rp404-orb {
    position: absolute;
    z-index: 0;
    right: 22px;
    bottom: 18px;
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: var(--secondary);
    border: var(--bw) solid var(--ink);
}

@media (max-width: 899px) {

    .rp404-orb {
        display: none;
    }

}
</style>