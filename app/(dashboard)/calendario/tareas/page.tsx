import { redirect } from "next/navigation";

/** «Tareas sugeridas» ahora vive junto al calendario; se conserva la dirección antigua. */
export default function TareasSugeridasPage() {
  redirect("/calendario");
}
