import React, { useCallback } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { gql, useQuery, useMutation } from "@apollo/client";
import "./Layers.css";

type Layer = {
  id: string;
  name: string;
  visible: boolean;
  color: string;
};

const GET_LAYERS = gql`
  query GetLayers {
    layers {
      id
      name
      visible
      color
    }
  }
`;

const TOGGLE_LAYER_VISIBILITY = gql`
  mutation ToggleLayerVisibility($id: ID!) {
    toggleLayerVisibility(id: $id) {
      id
      visible
    }
  }
`;

const SET_LAYERS_VISIBILITY = gql`
  mutation SetLayersVisibility($ids: [ID!]!, $visible: Boolean!) {
    setLayersVisibility(ids: $ids, visible: $visible) {
      id
      visible
    }
  }
`;

const LayerPanel: React.FC = () => {
  const { data, loading, error } = useQuery<{ layers: Layer[] }>(GET_LAYERS);

  const [toggleLayerVisibility] = useMutation(TOGGLE_LAYER_VISIBILITY);

  const [setLayersVisibility] = useMutation(SET_LAYERS_VISIBILITY);

  const toggleLayer = useCallback(
    (id: string) => {
      toggleLayerVisibility({
        variables: { id },
        optimisticResponse: {
          toggleLayerVisibility: {
            __typename: "Layer",
            id,
            visible:
              !data?.layers.find((layer) => layer.id === id)?.visible,
          },
        },
        update(cache, { data: mutationData }) {
          if (!mutationData) return;
          const updatedLayer = mutationData.toggleLayerVisibility;
          const existing = cache.readQuery<{ layers: Layer[] }>({ query: GET_LAYERS });
          if (!existing) return;

          cache.writeQuery({
            query: GET_LAYERS,
            data: {
              layers: existing.layers.map((layer) =>
                layer.id === updatedLayer.id
                  ? { ...layer, visible: updatedLayer.visible }
                  : layer
              ),
            },
          });
        },
      });
    },
    [toggleLayerVisibility, data]
  );

  const setAll = useCallback(
    (visible: boolean) => {
      if (!data) return;
      const ids = data.layers.map((layer) => layer.id);
      setLayersVisibility({
        variables: { ids, visible },
        optimisticResponse: {
          setLayersVisibility: ids.map((id) => ({
            __typename: "Layer",
            id,
            visible,
          })),
        },
        update(cache, { data: mutationData }) {
          if (!mutationData) return;
          const updatedLayers = mutationData.setLayersVisibility;
          const existing = cache.readQuery<{ layers: Layer[] }>({ query: GET_LAYERS });
          if (!existing) return;

          cache.writeQuery({
            query: GET_LAYERS,
            data: {
              layers: existing.layers.map((layer) => {
                const updated = updatedLayers.find((l: Layer) => l.id === layer.id);
                return updated ? { ...layer, visible: updated.visible } : layer;
              }),
            },
          });
        },
      });
    },
    [data, setLayersVisibility]
  );

  if (loading) {
    return (
      <section className="layer-panel" aria-live="polite" aria-busy="true">
        <div className="layer-header">Layers</div>
        <div className="layer-loading">Loading layers from server...</div>
      </section>
    );
  }

  if (error || !data?.layers) {
    return (
      <section className="layer-panel" role="status">
        <div className="layer-header">Layers</div>
        <div className="layer-error">{error?.message ?? "No layers"}</div>
      </section>
    );
  }

  const layers = data.layers;
  const visibleCount = layers.filter((l) => l.visible).length;

  return (
    <div className="layer-panel">
      <div className="layer-panel-header">Layers</div>
      <div className="layer-controls">
        <span className="sr-only" aria-hidden>
          {visibleCount} visible
        </span>
        <button
          className="control-btn"
          onClick={() => setAll(true)}
          aria-label="Show all layers"
        >
          Show All
        </button>
        <button
          className="control-btn"
          onClick={() => setAll(false)}
          aria-label="Hide all layers"
        >
          Hide All
        </button>
      </div>
      {layers.map((layer) => (
        <div key={layer.id} className="layer-row">
          <div className="layer-info">
            <div
              className="layer-color"
              style={{ backgroundColor: layer.color }}
            ></div>
            <span>{layer.name}</span>
          </div>
          <button
            className="layer-toggle-btn"
            onClick={() => toggleLayer(layer.id)}
            aria-label={
              layer.visible
                ? `Hide layer ${layer.name}`
                : `Show layer ${layer.name}`
            }
          >
            {layer.visible ? (
              <VisibilityIcon fontSize="small" />
            ) : (
              <VisibilityOffIcon fontSize="small" />
            )}
          </button>
        </div>
      ))}
    </div>
  );
};

export default LayerPanel;
