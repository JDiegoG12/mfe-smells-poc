/**
 * Async boundary required by Module Federation: the application is imported
 * dynamically so that the shared dependencies are negotiated before any
 * remote module is evaluated. Importing it statically makes the federation
 * runtime fail with RUNTIME-006.
 */
void import('./bootstrap').catch((error: unknown) => {
  // A federation or chunk failure would otherwise leave a blank page behind.
  const detail = error instanceof Error ? error.message : String(error);
  const node = document.getElementById('root');
  if (node !== null) {
    node.textContent = `No se pudo iniciar el microfrontend: ${detail}`;
  }
});
