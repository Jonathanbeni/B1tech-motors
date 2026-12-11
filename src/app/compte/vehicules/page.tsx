import type { Metadata } from "next";
import { vehicleLabel, type Vehicle } from "@/lib/compte";
import { requireClient, VEHICLE_COLUMNS } from "@/lib/session";
import { deleteVehicle } from "../actions";
import CompteNav from "../CompteNav";
import { VehicleForm } from "../forms";
import { CompteShell } from "../Shell";

export const metadata: Metadata = { title: "Mes véhicules" };

const km = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} km`;

export default function Vehicules() {
  return (
    <CompteShell>
      <VehicleList />
    </CompteShell>
  );
}

async function VehicleList() {
  const { supabase } = await requireClient();
  const { data, error } = await supabase.from("vehicles").select(VEHICLE_COLUMNS).order("created_at");
  const vehicles = (data ?? []) as Vehicle[];

  return (
    <>
      <CompteNav current="vehicules" title="Mes véhicules" />
      {error && <p className="ok bad">Erreur de chargement : {error.message}</p>}

      {vehicles.length > 0 && (
        <ul className="adm-list cpt-list">
          {vehicles.map((v) => (
            <li key={v.id} className="q">
              <details>
                <summary>
                  <span className="who">
                    <b>
                      {v.marque} {v.modele}
                    </b>
                    <span>{[v.annee, v.motorisation, v.immatriculation, v.kilometrage != null && km(v.kilometrage)].filter(Boolean).join(" · ") || "Détails à compléter"}</span>
                  </span>
                  <span className="when">Modifier</span>
                </summary>
                <div className="q-body">
                  <VehicleForm vehicle={v} />
                  <form action={deleteVehicle} className="cpt-del">
                    <input type="hidden" name="id" value={v.id} />
                    <button className="adm-btn ghosty" aria-label={`Supprimer ${vehicleLabel(v)}`}>
                      Supprimer ce véhicule
                    </button>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <section className="adm-panel cpt-add" aria-labelledby="t-add">
        <h2 id="t-add">{vehicles.length ? "Ajouter un autre véhicule" : "Ajouter mon véhicule"}</h2>
        <p className="note">
          Marque et modèle suffisent. L&apos;immatriculation et la motorisation m&apos;aident à commander les bonnes pièces.
        </p>
        <VehicleForm />
      </section>
    </>
  );
}
