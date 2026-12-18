import type { Metadata } from "next";
import { EMPRESA } from "@/lib/legal/empresa";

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
        Versión 2026-12, del 18 de diciembre de 2026 · Preparada conforme a la Ley 21.719 sobre Protección
        de Datos Personales, que entra en vigencia el 15 de octubre de 2027 (Ley 21.855)
      </p>

      <H2>1. Responsable del tratamiento</H2>
      <P>
        El responsable del tratamiento de tus datos es {EMPRESA.razonSocial}, RUT {EMPRESA.rut},
        dueña del servicio AgroFrutal, con domicilio en {EMPRESA.domicilio}. Su representante legal
        es {EMPRESA.representante}. Correo de contacto: {EMPRESA.correo}.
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

      <P>
        Estos datos son de quienes tienen una cuenta y de quienes visitan el sitio. Los obtenemos de
        lo que tú nos entregas y de tu uso de la app; del estado de tus pagos nos informa Mercado
        Pago. No compramos datos ni los sacamos de otras fuentes.
      </P>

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
        Prestamos el servicio con proveedores que tratan datos por encargo nuestro: Supabase (base
        de datos y cuentas, alojadas en São Paulo, Brasil), Vercel (hosting web) y Resend (envío de
        los correos de tu cuenta, como la confirmación del registro).
      </P>
      <P>
        Otros reciben datos y responden por su propio tratamiento: Mercado Pago, cuando contratas un
        plan, y los servicios de mapas Esri, EOX y OpenStreetMap, que al abrir el mapa de tu terreno
        reciben tu dirección IP y la zona que estás mirando, pero no tu nombre ni tu cuenta.
      </P>
      <P>
        Por eso tus datos pueden tratarse fuera de Chile, principalmente en Brasil y Estados Unidos.
        La Agencia de Protección de Datos Personales todavía no ha publicado qué países considera
        adecuados. Supabase, Vercel y Resend ofrecen acuerdos de tratamiento de datos que los
        limitan a nuestras instrucciones y les exigen medidas de seguridad. Si quieres saber más
        sobre estas transferencias, escríbenos.
      </P>

      <H2>Seguridad</H2>
      <Ul
        items={[
          "La conexión con el sitio va siempre cifrada.",
          "La base de datos solo deja que cada cuenta lea y cambie sus propios datos.",
          "El acceso de administración está restringido y los datos de tu tarjeta nunca pasan por nuestros servidores.",
          "Si una falla de seguridad pone en riesgo tus datos, avisamos a la autoridad y, cuando corresponda, a ti, sin dilaciones indebidas.",
        ]}
      />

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
          "Cualquier otra petición: “Solicitudes sobre tus datos” en tu perfil, donde ves su estado y la respuesta, o por correo si no tienes cuenta.",
          `Correo para solicitudes: ${EMPRESA.correo}.`,
          "Puedes retirar un consentimiento cuando quieras. No afecta lo que se hizo antes de retirarlo.",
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
