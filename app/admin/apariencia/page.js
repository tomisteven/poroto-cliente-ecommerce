import Link from 'next/link';
import { PageHeader } from '@/components/admin/ui';

export default function AdminAppearancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Diseño"
        title="Apariencia"
        description="Colores, tipografías, bordes y estilos de botones y tarjetas."
        actions={<Link href="/admin/configuracion" className="btn-primary">Editar tema</Link>}
      />
      <div className="surface-card p-6">
        <h2 className="text-lg font-extrabold">Tema de la tienda</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          La edición del tema está integrada en Configuración → Apariencia. Desde ahí podés modificar las variables
          de color, tipografía y estilos, y publicar los cambios para que se revaliden en el storefront.
        </p>
        <Link href="/admin/configuracion" className="btn-outline mt-5">Ir a Configuración</Link>
      </div>
    </div>
  );
}
