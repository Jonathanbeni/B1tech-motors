"use client";

import Link from "next/link";
import type { ChangeEvent } from "react";
import { vehicleLabel, type Vehicle } from "@/lib/compte";

/**
 * Liste des véhicules du client connecté, dans les formulaires devis / rendez-vous.
 * Choisir un véhicule remplit la marque, le modèle et l'année du même formulaire.
 */
export default function VehiclePicker({ vehicles, defaultId }: { vehicles: Vehicle[]; defaultId?: string }) {
  if (!vehicles.length) {
    return (
      <p className="note field full">
        Astuce : <Link href="/compte/vehicules">enregistrez votre véhicule</Link> pour ne plus avoir à le décrire.
      </p>
    );
  }

  const onChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const form = e.currentTarget.form;
    const v = vehicles.find((x) => x.id === e.currentTarget.value);
    const set = (name: string, value: string) => {
      const el = form?.elements.namedItem(name);
      if (el instanceof HTMLInputElement) el.value = value;
    };
    set("marque", v?.marque ?? "");
    set("modele", v?.modele ?? "");
    set("annee", v?.annee ? String(v.annee) : "");
  };

  return (
    <div className="field full">
      <label htmlFor="vehicle_id">Mon véhicule</label>
      <select id="vehicle_id" name="vehicle_id" defaultValue={defaultId ?? ""} onChange={onChange} aria-describedby="vehicle_id-hint">
        <option value="">Un autre véhicule</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {vehicleLabel(v)}
          </option>
        ))}
      </select>
      <span className="hint" id="vehicle_id-hint">
        Choisir un véhicule remplit la marque, le modèle et l&apos;année.
      </span>
    </div>
  );
}
