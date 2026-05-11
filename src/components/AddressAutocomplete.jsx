import { useEffect } from "react";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";

export default function AddressAutocomplete({
  value,
  onChange,
  onSelectDetails,
  city = "",
  province = "",
}) {
  const [open, setOpen] = useState(false);
  const [bias, setBias] = useState(null);

  // Intentar obtener la ubicación del usuario para dar prioridad a resultados locales
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setBias({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("Geolocation permission denied or error:", error);
        }
      );
    }
  }, []);

  const {
    ready,
    value: inputValue,
    suggestions: { status, data },
    setValue: setInputValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: {
        country: "ar",
        ...(city && { locality: city }),
        ...(province && { administrativeArea: province }),
      },
      types: ["address"],
      // Si tenemos la ubicación, le damos un "empujón" a los resultados cercanos (50km)
      ...(bias &&
        window.google && {
          location: new window.google.maps.LatLng(bias.lat, bias.lng),
          radius: 50000,
        }),
    },
    debounce: 300,
    defaultValue: value,
  });

  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value, false);
    }
  }, [value]);

  const handleInput = (e) => {
    setInputValue(e.target.value);
    onChange(e.target.value);
  };

  const handleSelect = async (address) => {
    setInputValue(address, false);
    onChange(address);
    clearSuggestions();
    setOpen(false);

    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);

      // Extract other details if needed (city, province, etc.)
      const addressComponents = results[0].address_components;
      const details = {
        lat,
        lng,
        city: "",
        province: "",
        zip: "",
      };

      addressComponents.forEach((component) => {
        const types = component.types;
        if (types.includes("street_number")) {
          details.streetNumber = component.long_name;
        }
        if (types.includes("route")) {
          details.streetName = component.long_name;
        }
        if (types.includes("locality")) {
          details.city = component.long_name;
        }
        if (types.includes("administrative_area_level_1")) {
          details.province = component.long_name;
        }
        if (types.includes("postal_code")) {
          details.zip = component.long_name;
        }
      });

      // Construir dirección limpia (Calle + Altura)
      if (details.streetName) {
        details.address = details.streetNumber
          ? `${details.streetName} ${details.streetNumber}`
          : details.streetName;
      }

      onSelectDetails(details);
    } catch (error) {
      console.error("Error fetching coordinates: ", error);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
        <Input
          placeholder="Ej: Av. Santa Fe 1234..."
          value={inputValue}
          onChange={handleInput}
          disabled={!ready}
          className="pl-10 bg-zinc-900 border-zinc-800 text-white focus-visible:ring-primary"
          onFocus={() => setOpen(true)}
        />
      </div>

      {open && status === "OK" && (
        <div className="absolute z-50 w-full mt-1 bg-zinc-900 border border-zinc-800 rounded-md shadow-lg max-h-60 overflow-auto animate-in fade-in slide-in-from-top-1">
          {data.map(({ place_id, description }) => (
            <div
              key={place_id}
              className="px-4 py-2 hover:bg-zinc-800 cursor-pointer text-sm text-zinc-300 transition-colors flex items-center gap-2"
              onClick={() => handleSelect(description)}
            >
              <Search className="h-3 w-3 text-zinc-500" />
              {description}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
