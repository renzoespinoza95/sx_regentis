<template>

    <a href="https://wa.me/51988689682" target="_blank" rel="noopener" class="wa-btn">

        <i class="fa fa-whatsapp"></i>

        <span>
            Consultar ahora
        </span>

    </a>

</template>

<script setup>
</script>

<style scoped>
/* Conserva el verde de WhatsApp, con la forma y sombra del tema */
.wa-btn {
    display: inline-flex;
    align-items: center;
    gap: .6rem;
    padding: .8rem 1.6rem;
    background: #2fd05e;
    color: var(--ink);
    border: var(--bw) solid var(--ink);
    border-radius: var(--pill);
    box-shadow: var(--shadow-sm);
    font-family: var(--font-body);
    font-size: .8rem;
    font-weight: 700;
    letter-spacing: var(--label-ls);
    text-transform: var(--label-case);
    text-decoration: none;
    transition: transform .1s, box-shadow .1s;
}

.wa-btn i {
    font-size: 1.1rem;
}

.wa-btn:hover {
    transform: translate(2px, 2px);
    box-shadow: none;
}

.wa-btn:active {
    transform: translate(3px, 3px);
}
</style>