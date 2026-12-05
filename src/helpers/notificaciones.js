import {
  registrarSuscripcionApi,
  eliminarSuscripcionApi,
} from "./queries";

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

// ===== COMPATIBILIDAD =====

export const soportaNotificaciones = () => {
  return (
    window.isSecureContext &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
};

// ===== CONVERTIR CLAVE VAPID =====

const convertirClaveVapid = (clave) => {
  const padding = "=".repeat((4 - (clave.length % 4)) % 4);

  const base64 = (clave + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const datos = window.atob(base64);

  return Uint8Array.from(datos, (caracter) =>
    caracter.charCodeAt(0)
  );
};

// ===== OBTENER SERVICE WORKER =====

const obtenerServiceWorker = async () => {
  if (!soportaNotificaciones()) {
    throw new Error(
      "Este dispositivo no admite notificaciones Push"
    );
  }

  const registro = await navigator.serviceWorker.getRegistration();

  if (!registro?.active) {
    throw new Error("El Service Worker todavía no está activo");
  }

  return registro;
};

// ===== CONSULTAR SUSCRIPCIÓN LOCAL =====

export const obtenerSuscripcionActual = async () => {
  const registro = await obtenerServiceWorker();

  return await registro.pushManager.getSubscription();
};

// ===== ACTIVAR NOTIFICACIONES =====

export const activarNotificaciones = async () => {
  if (!soportaNotificaciones()) {
    throw new Error(
      "Este dispositivo no admite notificaciones Push"
    );
  }

  if (!VAPID_PUBLIC_KEY) {
    throw new Error("Falta configurar la clave pública VAPID");
  }

  const permiso = await Notification.requestPermission();

  if (permiso !== "granted") {
    throw new Error("No se concedió permiso para las notificaciones");
  }

  const registro = await obtenerServiceWorker();

  let suscripcion = await registro.pushManager.getSubscription();

  if (!suscripcion) {
    suscripcion = await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertirClaveVapid(VAPID_PUBLIC_KEY),
    });
  }

  await registrarSuscripcionApi(suscripcion.toJSON());

  return suscripcion;
};

// ===== DESACTIVAR NOTIFICACIONES =====

export const desactivarNotificaciones = async () => {
  const suscripcion = await obtenerSuscripcionActual();

  if (!suscripcion) {
    return true;
  }

  await eliminarSuscripcionApi(suscripcion.endpoint);

  await suscripcion.unsubscribe();

  return true;
};