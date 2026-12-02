<template>
  <div class="flex items-center gap-2 mt-3">
    <div class="rating-stars text-lg">
      <i class="fa fa-star"></i>
      <i class="fa fa-star"></i>
      <i class="fa fa-star"></i>
      <i class="fa fa-star"></i>
      <i class="fa fa-star-half-o"></i>
    </div>

    <span class="rating-badge text-xs px-3 py-1 rounded-full">
      4.5/5
    </span>
  </div>
</template>

<script setup>
</script>

<style scoped>
.rating-stars {
  color: var(--secondary);
}

.rating-badge {
  background: var(--primary);
  color: var(--on-primary, #fff);
}
</style>