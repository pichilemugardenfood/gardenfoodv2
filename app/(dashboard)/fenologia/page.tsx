import { redirect } from "next/navigation";

/**
 * «Fenología y quiz» dio paso a Yema (/aprende). Quien llegue por un enlace
 * guardado cae en las lecciones; la línea de vida de cada especie sigue en la
 * pestaña Fenología de su ficha.
 */
export default function FenologiaPage() {
  redirect("/aprende");
}
