import type { Instrumentation } from "next";

/** Toda excepción sin atrapar del servidor pasa por aquí. */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { avisar } = await import("@/lib/alertas");
  // El mensaje puede traer datos de una persona: va solo la ruta del archivo y
  // el digest, que permite encontrar el error completo en los registros.
  const digest = typeof err === "object" && err !== null && "digest" in err ? ` (digest ${String(err.digest)})` : "";
  await avisar("errores", `${request.method} ${context.routePath}${digest}`);
};
