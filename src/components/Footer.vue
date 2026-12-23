<script>
export default {
  name: 'Footer',
  data() {
    return {
      currentYear: new Date().getFullYear()
    }
  }
}
</script>

<template>
  <footer class="footer">
    <p>
      A collective based in Chicago and Nashville. Founded by
      <a href="https://rkdvis.com/" target="_blank" rel="noopener">Ramzi Dreessen</a>.
      <a href="mailto:hello@fixyourvibes.com">hello@fixyourvibes.com</a> © {{ currentYear }}
    </p>
  </footer>
</template>

<style lang="scss" scoped>
@import '../styles/variables.scss';

.footer {
  position: relative;
  z-index: 1;
  background: #0f0f0f;
  padding: $spacing-md;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);

  p {
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;

    a {
      color: #c0c0c0;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s ease;
      border-bottom: 1px solid rgba(192, 192, 192, 0.3);

      &:hover {
        color: #ffffff;
        border-bottom-color: #ffffff;
      }
    }
  }
}
</style>
