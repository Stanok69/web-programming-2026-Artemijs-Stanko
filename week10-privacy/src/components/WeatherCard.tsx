import { fetchWeather } from "../api";
import { isBoolean } from "../guards";
import { useFetch } from "../hooks/useFetch";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { describeWeather } from "../weather";
import StatCard from "./StatCard";

export const WEATHER_CONSENT_KEY = "campusflow.week10.weatherConsent";

const smallButton =
  "mt-2 rounded-lg border border-line px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-[#f1f3f8] focus-visible:outline-2 focus-visible:outline-primary";

interface WeatherCardProps {
  index: string;
}

// Vārti: kamēr nav piekrišanas, NEKĀDA pieprasījuma uz Open-Meteo.
function WeatherCard({ index }: WeatherCardProps) {
  const [consent, setConsent] = useLocalStorage<boolean>(WEATHER_CONSENT_KEY, false, isBoolean);

  if (!consent) {
    return (
      <StatCard
        index={index}
        label="Rīga now"
        value="–"
        note="Weather comes from Open-Meteo. It will see your IP address."
      >
        <button type="button" className={smallButton} onClick={() => setConsent(true)}>
          Show weather
        </button>
      </StatCard>
    );
  }

  return <LiveWeather index={index} onTurnOff={() => setConsent(false)} />;
}

interface LiveWeatherProps {
  index: string;
  onTurnOff: () => void;
}

// useFetch dzīvo ŠEIT. Šī komponente parādās tikai pēc piekrišanas — tikai tad notiek fetch.
function LiveWeather({ index, onTurnOff }: LiveWeatherProps) {
  const { state: weather } = useFetch(fetchWeather);
  const turnOff = (
    <button type="button" className={smallButton} onClick={onTurnOff}>
      Turn off
    </button>
  );

  if (weather.status === "loading") {
    return <StatCard index={index} label="Rīga now" value="…" note="Loading weather…" />;
  }
  if (weather.status === "error") {
    return (
      <StatCard index={index} label="Rīga now" value="–" note="Weather unavailable" tone="danger">
        {turnOff}
      </StatCard>
    );
  }
  if (weather.status === "success") {
    const current = weather.data;
    return (
      <StatCard
        index={index}
        label="Rīga now"
        value={`${Math.round(current.temperature)}°C`}
        note={`${describeWeather(current.weatherCode)} · ${Math.round(current.windSpeed)} km/h · ${current.time.slice(11)}`}
      >
        {turnOff}
      </StatCard>
    );
  }
  const check: never = weather;
  return check;
}

export default WeatherCard;
