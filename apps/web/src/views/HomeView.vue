<template>
  <article>
    <img src="../assets/cat.jpg" alt="mimi cat" />
    <h1>Home :)</h1>
    <p>
      Lorem, ipsum dolor sit amet consectetur adipisicing elit. Natus, qui. Nesciunt eos, provident
      ullam laboriosam nulla voluptate voluptatem, atque odit debitis esse alias ut accusamus velit
      ipsum illum? Voluptates, ipsa accusamus? Architecto atque doloremque, commodi quam soluta
      rerum, aliquam, adipisci facere error accusamus dolor. Odit adipisci natus impedit recusandae
      tempore?
    </p>
  </article>
</template>

<style scoped>
article {
  padding: var(--space-7) 0;
  display: flex;
  flex-flow: column;
  justify-content: start;
  align-items: start;
  gap: var(--space-4);
  padding: var(--space-7) 0;
}

h1 {
  padding-top: var(--space-3);
  padding-bottom: var(--space-3);
  font-size: 1.6rem;
  font-weight: 650;
}

img {
  width: auto;
  max-width: 100%;
  max-height: 22rem;
  object-fit: contain;
  border-radius: var(--space-2);
}

p {
  line-height: 1.5;
}
</style>
