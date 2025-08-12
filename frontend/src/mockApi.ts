export type Layer = {
  id: string;
  name: string;
  visible: boolean;
  color?: string;
};

const MOCK_LAYERS: Layer[] = [
  { id: "1", name: "Walls", visible: true, color: "#d33" },
  { id: "2", name: "Furniture", visible: true, color: "#2db34a" },
  { id: "3", name: "Electrical", visible: false, color: "#2b6cff" },
  { id: "4", name: "Dimensions", visible: true, color: "#ff9800" },
  { id: "5", name: "Annotations", visible: true, color: "#9c27b0" }
];

export function fetchLayersGraphQLMock(): Promise<{ data: { layers: Layer[] } }> {
  // emulate network latency
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: { layers: MOCK_LAYERS.map(l => ({ ...l })) } });
    }, 4000);
  });
}
