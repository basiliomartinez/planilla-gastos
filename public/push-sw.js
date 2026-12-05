self.addEventListener("push", (event) => {
  let datos = {};

  try {
    datos = event.data ? event.data.json() : {};
  } catch {
    datos = {};
  }

  const titulo = datos.titulo || "Cuentas Claras";

  const opciones = {
    body: datos.mensaje || "Tenés un nuevo recordatorio.",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    vibrate: [200, 100, 200],
    data: {
      url: "/",
    },
  };

  event.waitUntil(
    self.registration.showNotification(titulo, opciones)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = new URL("/", self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then(async (clientes) => {
        for (const cliente of clientes) {
          if (
            new URL(cliente.url).origin === self.location.origin &&
            "focus" in cliente
          ) {
            return cliente.focus();
          }
        }

        return self.clients.openWindow(url);
      })
  );
});