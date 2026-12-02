<template>

    <div class="rp404-media">

        <div class="rp404-frame-wrap">

            <div class="rp404-frame">

                <img src="https://barsi-img.b-cdn.net/recursos/logo-regentis.png" alt="Ofer.lat" class="rp404-logo" />

            </div>

            <!-- stickers -->
            <FloatingIcon icon="fa-shopping-cart" bg="var(--accent)" class="rp404-ic1" />

            <FloatingIcon icon="fa-check" bg="var(--secondary)" :delay="true" class="rp404-ic2" />

        </div>

    </div>

</template>

<script setup>

import FloatingIcon from './FloatingIcon.vue'

</script>

<style scoped>
.rp404-media {
    display: flex;
    justify-content: center;
}

.rp404-frame-wrap {
    position: relative;
    width: 100%;
    max-width: 380px;
    transform: rotate(var(--frame-rot));
}

.rp404-frame {
    display: grid;
    place-items: center;
    aspect-ratio: 1 / 1;
    padding: 1.6rem;
    background: color-mix(in srgb, var(--accent) 35%, #fff);
    border: calc(var(--bw) + 1px) solid var(--ink);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
}

.rp404-logo {
    width: 100%;
    max-width: 85%;
    height: auto;
    object-fit: contain;
}

.rp404-ic1 {
    top: -18px;
    left: -18px;
}

.rp404-ic2 {
    right: -16px;
    bottom: 36px;
}
</style>