import { useEffect, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import { Bell, BellFill, BellSlashFill } from "react-bootstrap-icons";
import Swal from "sweetalert2";

import {
  soportaNotificaciones,
  obtenerSuscripcionActual,
  activarNotificaciones,
  desactivarNotificaciones,
} from "../../helpers/notificaciones";

const BotonNotificaciones = () => {
  const [activadas, setActivadas] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [disponibles, setDisponibles] = useState(false);
  const [bloqueadas, setBloqueadas] = useState(false);

  // ==========================================
  // VERIFICAR ESTADO
  // ==========================================

  useEffect(() => {
    const verificarEstado = async () => {
      const compatibles = soportaNotificaciones();

      setDisponibles(compatibles);

      if (!compatibles) return;

      setBloqueadas(Notification.permission === "denied");

      try {
        const suscripcion = await obtenerSuscripcionActual();

        setActivadas(Boolean(suscripcion));
      } catch (error) {
        console.error(
          "Error al verificar notificaciones:",
          error
        );
      }
    };

    verificarEstado();
  }, []);

  // ==========================================
  // ACTIVAR NOTIFICACIONES
  // ==========================================

  const activar = async () => {
    setProcesando(true);

    try {
      await activarNotificaciones();

      setActivadas(true);
      setBloqueadas(false);

      await Swal.fire({
        title: "¡Notificaciones activadas!",
        text: "Este dispositivo quedó registrado para recibir recordatorios.",
        icon: "success",
        confirmButtonColor: "#198754",
      });
    } catch (error) {
      setBloqueadas(Notification.permission === "denied");

      await Swal.fire({
        title: "No se pudieron activar",
        text: error.message,
        icon: "error",
      });
    } finally {
      setProcesando(false);
    }
  };

  // ==========================================
  // DESACTIVAR NOTIFICACIONES
  // ==========================================

  const desactivar = async () => {
    setProcesando(true);

    try {
      await desactivarNotificaciones();

      setActivadas(false);

      await Swal.fire({
        title: "Notificaciones desactivadas",
        text: "Este dispositivo dejará de recibir recordatorios.",
        icon: "success",
      });
    } catch (error) {
      await Swal.fire({
        title: "No se pudieron desactivar",
        text: error.message,
        icon: "error",
      });
    } finally {
      setProcesando(false);
    }
  };

  // ==========================================
  // CONFIGURAR NOTIFICACIONES
  // ==========================================

  const configurarNotificaciones = async () => {
    if (procesando) return;

    if (!disponibles) {
      await Swal.fire({
        title: "Notificaciones no disponibles",
        text: "Este navegador no admite notificaciones Push.",
        icon: "info",
      });

      return;
    }

    if (Notification.permission === "denied") {
      setBloqueadas(true);

      await Swal.fire({
        title: "Notificaciones bloqueadas",
        text: "Debés habilitar los permisos desde la configuración de tu navegador o dispositivo.",
        icon: "warning",
      });

      return;
    }

    setBloqueadas(false);

    const resultado = await Swal.fire({
      title: "Notificaciones",

      text: activadas
        ? "Este dispositivo tiene una suscripción local. ¿Querés desactivarla?"
        : "¿Querés activar los recordatorios de vencimientos en este dispositivo?",

      icon: "question",

      showCancelButton: true,

      confirmButtonText: activadas
        ? "Desactivar"
        : "Activar",

      cancelButtonText: "Cancelar",

      confirmButtonColor: activadas
        ? "#dc3545"
        : "#198754",

      cancelButtonColor: "#6c757d",
    });

    if (!resultado.isConfirmed) return;

    if (activadas) {
      await desactivar();
    } else {
      await activar();
    }
  };

  // ==========================================
  // BOTÓN
  // ==========================================

  return (
    <Button
      variant={
        bloqueadas
          ? "outline-danger"
          : activadas
            ? "outline-success"
            : "outline-secondary"
      }
      size="sm"
      className="ms-md-2 my-2 my-md-0"
      onClick={configurarNotificaciones}
      disabled={procesando}
      title="Configurar notificaciones"
      aria-label="Configurar notificaciones"
    >
      {procesando ? (
        <Spinner animation="border" size="sm" />
      ) : bloqueadas ? (
        <BellSlashFill size={20} />
      ) : activadas ? (
        <BellFill size={20} />
      ) : (
        <Bell size={20} />
      )}
    </Button>
  );
};

export default BotonNotificaciones;