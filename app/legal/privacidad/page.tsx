import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  robots: { index: false, follow: false },
};

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-8 mb-3 text-lg font-semibold">{children}</h2>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{children}</p>;
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="mb-3 list-disc pl-5 text-sm leading-relaxed text-muted-foreground">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export default function PrivacidadPage() {
  return (
    <article className="prose-sm max-w-none">
      <h1 className="mb-1 text-2xl font-semibold">Política de Privacidad</h1>
      <p className="mb-6 text-xs text-muted-foreground">
        Actualizada el 18 de diciembre de 2026 · Preparada conforme a la Ley 21.719 sobre Protección
        de Datos Personales, que entra en vigencia el 15 de octubre de 2027 (Ley 21.855)
      </p>

      <div className="mb-6 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-200">
        Responsable: Hugo Montenegro (GardenFood), emprendedor individual · RUT por completar al
        formalizar. Contacto: pichilemugardenfood@gmail.com. Desarrollo: Johan Gutierrez. Texto
        plantilla pendiente de validación por abogado antes de monetizar.
      </div>

      <H2>1. Responsable del tratamiento</H2>
      <P>
        El responsable del tratamiento de tus datos es Hugo Montenegro (GardenFood), emprendedor
        individual, RUT [completar al formalizar], con contacto en pichilemugardenfood@gmail.com.
        Toda consulta o ejercicio de derechos se atiende por ese correo y desde la sección
        &quot;Tus derechos&quot; de tu perfil.
      </P>

      <H2>Datos que tratamos</H2>
      <Ul
        items={[
          "Cuenta: nombre, correo electrónico, comuna, región y zona agroclimática declaradas al registrarte.",
          "Tu huerto: huertos, árboles, tareas y registros de cosechas, y los polígonos/superficie de tu terreno si lo dibujas en el mapa.",
          "Telemetría de producto: identificadores del dispositivo y de sesión, páginas vistas, tiempo de permanencia, profundidad de scroll, interacciones con fichas y banners, metadatos técnicos (sistema operativo, navegador, resolución, conexión) y ubicación aproximada según tu comuna declarada.",
          "Consentimientos: cada elección de privacidad que haces, con su fecha, vigencia, dirección IP y navegador, como prueba de lo que aceptaste o rechazaste.",
          "Solicitudes de derechos: lo que nos pides sobre tus datos, tu correo y nuestra respuesta.",
          "Pagos: gestionados íntegramente por Mercado Pago; nosotros solo recibimos referencias del plan y su estado.",
        ]}
      />

      <H2>Con qué finalidades y con qué base legal</H2>
      <Ul
        items={[
          "Prestar el servicio (cuenta, huerto, calendario, calculadoras): ejecución del contrato contigo.",
          "Mejorar el producto: analítica de producto de primer partido sobre el uso de la app — interés legítimo, al cual puedes oponerte desde el banner o Ajustes de privacidad. Dejamos de hacerlo de inmediato, en todos los dispositivos donde uses tu cuenta.",
          "Seguridad y prevención de fraude: interés legítimo.",
          "Publicidad personalizada, geolocalización precisa, compartición con socios comerciales y vinculación de dispositivos: únicamente con tu consentimiento expreso, revocable en cualquier momento.",
          "Cumplir obligaciones tributarias (boletas): obligación legal.",
        ]}
      />

      <H2>Sobre la publicidad y el modelo de datos</H2>
      <P>
        No vendemos ni entregamos tus datos personales. El modelo es clean-room: una marca compra
        la entrega de publicidad contra un segmento (por ejemplo, «personas interesadas en fertilizantes orgánicos») y recibe solo reportes de entrega agregados — impresiones, clics
        y CTR de grupos de mínimo 50 usuarios, sin ningún dato identificable. Los datos personales
        nunca salen de AgroFrutal. Tus datos solo se computan en esos segmentos si tienes vigente
        el consentimiento «Compartir con socios comerciales» (revocable en cualquier momento desde
        tu perfil); la publicidad contextual se sirve sin datos de comportamiento y la
        personalizada únicamente con tu consentimiento.
      </P>

      <H2>Encargados y transferencias internacionales</H2>
      <P>
        Prestamos el servicio con proveedores que actúan como encargados del tratamiento:
        Supabase (base de datos y autenticación, con los datos alojados en São Paulo, Brasil),
        Vercel (hosting web) y Mercado Pago (pagos). Tus datos pueden tratarse fuera de Chile según
        las condiciones de tratamiento de datos de cada proveedor. Si quieres saber más sobre estas
        transferencias, escríbenos.
      </P>

      <H2>Decisiones automatizadas</H2>
      <P>
        No tomamos decisiones automatizadas que tengan efectos legales sobre ti o te afecten de
        forma significativa. Si aceptas la publicidad personalizada o compartir con socios, un
        sistema de reglas te asigna segmentos de interés según tu uso de la app (por ejemplo,
        «interés en cítricos») solo para elegir qué anuncios mostrar y para las estadísticas
        agregadas. Si retiras el permiso, ese perfil se borra en la siguiente actualización, que
        corre cada 6 horas. Las recomendaciones de riego, poda y cultivo son cálculos agronómicos.
      </P>

      <H2>Plazos de conservación</H2>
      <Ul
        items={[
          "Cuenta y datos del huerto: mientras tu cuenta exista.",
          "Consentimientos y oposiciones: 390 días desde cada elección, luego se eliminan.",
          "Solicitudes de derechos: hasta 24 meses después de cerradas, o hasta que elimines tu cuenta.",
          "Eventos de telemetría: hasta 24 meses, luego se eliminan.",
          "Datos de pagos y boletas: los plazos que exija la normativa tributaria.",
        ]}
      />

      <H2>Tus derechos</H2>
      <P>
        Puedes ejercer en cualquier momento, de forma gratuita: acceso y actualización,
        rectificación, supresión (eliminación de cuenta y datos), portabilidad (descarga en JSON),
        oposición al tratamiento basado en interés legítimo y bloqueo temporal del uso de tus datos.
      </P>
      <Ul
        items={[
          "Portabilidad y supresión: sección “Tus derechos sobre tus datos” en tu perfil. Son inmediatas. Si tienes una suscripción, al eliminar la cuenta la cancelamos en Mercado Pago.",
          "Oposición y consentimientos: Ajustes de privacidad en tu perfil, o el banner de la primera visita.",
          "Cualquier otra petición: “Solicitudes sobre tus datos” en tu perfil, donde ves su estado y la respuesta, o por correo a pichilemugardenfood@gmail.com si no tienes cuenta.",
          "Plazos: respondemos en un máximo de 30 días corridos, que podemos prorrogar una sola vez por hasta 30 días más. Un bloqueo temporal lo respondemos en 2 días hábiles.",
          "Mientras revisamos un bloqueo dejamos de usar tus datos para analítica, segmentos y publicidad.",
          "Si rechazamos tu solicitud, te decimos por qué. Si no quedas conforme, puedes reclamar ante la Agencia de Protección de Datos Personales cuando entre en funciones.",
        ]}
      />

      <H2>Menores de edad</H2>
      <P>
        El registro está dirigido a mayores de 14 años. Para usuarios entre 14 y 16 años se requiere
        la autorización de sus representantes legales, y el titular de esos datos puede solicitar la
        supresión en cualquier momento.
      </P>

      <H2>Cambios de esta política</H2>
      <P>
        Publicaremos aquí toda modificación con su fecha de vigencia. Si un cambio afecta
        tratamientos basados en consentimiento, pediremos de nuevo tu elección.
      </P>
    </article>
  );
}
