"use client";

import { useSyncExternalStore } from "react";
import {
  getDossierRelay,
  subscribeDossierRelay,
} from "./dossierFlight";

function getServerRelaySnapshot() {
  return null;
}

export function DossierFlightLayer() {
  const relay = useSyncExternalStore(
    subscribeDossierRelay,
    getDossierRelay,
    getServerRelaySnapshot
  );

  if (!relay) return null;

  return (
    <div
      className="sr-only"
      data-dossier-relay={relay.phase}
      data-dossier-relay-slug={relay.slug}
      aria-hidden="true"
    />
  );
}
