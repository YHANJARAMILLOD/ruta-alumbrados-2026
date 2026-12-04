import App from "@/components/App";
import { estaciones, lugares, metricas, temporada } from "@/lib/datos";

export default function Page() {
  return <App lugares={lugares} estaciones={estaciones} metricas={metricas} temporada={temporada} />;
}
