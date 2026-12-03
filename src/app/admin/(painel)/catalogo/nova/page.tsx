import { KnifeWizard } from "@/components/admin/KnifeWizard/KnifeWizard";
import { wizardTipos } from "@/lib/catalog/categorias";
import { getDb } from "@/lib/env";

export default async function NovaFacaPage() {
  return <KnifeWizard tipos={await wizardTipos(getDb())} />;
}
