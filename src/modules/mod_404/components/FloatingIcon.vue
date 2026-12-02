<template>

    <div class="fi" :class="delay ? 'animate-float2' : 'animate-float'" :style="{ background: bg }">

        <i :class="`fa ${icon}`"></i>

    </div>

</template>

<script setup>

defineProps({

    icon: String,
    bg: String,
    delay: Boolean

})

</script>

<style scoped>
.fi {
    position: absolute;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border: var(--bw) solid var(--ink);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-sm);
    color: var(--ink);
    font-size: 1.4rem;
}

@keyframes floaty {

    0%,
    100% {

        transform: translateY(0px);

    }

    50% {

        transform: translateY(-12px);

    }

}

@keyframes floaty2 {

    0%,
    100% {

        transform: translateY(0px);

    }

    50% {

        transform: translateY(-8px);

    }

}

.animate-float {

    animation: floaty 3s ease-in-out infinite;

}

.animate-float2 {

    animation: floaty2 2.6s ease-in-out infinite;

}
</style>