"use client";

import { useEffect, useState } from "react";

const DEFAULT_LOCATION = { lat: 40.7128, lng: -74.006 }; // New York City

export function useLocation() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setLoaded(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLoaded(true);
      },
      (err) => {
        setError(err.message);
        setLoaded(true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  }, []);

  return { location, loaded, error };
}
