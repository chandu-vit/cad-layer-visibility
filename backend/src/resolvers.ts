import { GraphQLScalarType, Kind } from "graphql";

const layers = [
  {
    id: "1",
    name: "Walls",
    visible: true,
    color: "#ff0000",
    lastModified: new Date(),
  },
  {
    id: "2",
    name: "Furniture",
    visible: true,
    color: "#00ff00",
    lastModified: new Date(),
  },
  {
    id: "3",
    name: "Electrical",
    visible: false,
    color: "#0000ff",
    lastModified: new Date(),
  },
];

const DateTime = new GraphQLScalarType({
  name: "DateTime",
  description: "DateTime scalar type",
  parseValue(value) {
    return new Date(value);
  },
  serialize(value) {
    return value instanceof Date ? value.toISOString() : null;
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

export const resolvers = {
  DateTime,

  Query: {
    layers: (_parent, args) => {
      let filteredLayers = layers;

      if (typeof args.visible === "boolean") {
        filteredLayers = filteredLayers.filter(l => l.visible === args.visible);
      }

      if (args.search) {
        const searchLower = args.search.toLowerCase();
        filteredLayers = filteredLayers.filter(l =>
          l.name.toLowerCase().includes(searchLower)
        );
      }

      return filteredLayers;
    },
  },

  Mutation: {
    toggleLayerVisibility: (_parent, { id }) => {
      const layer = layers.find(l => l.id === id);
      if (!layer) throw new Error("Layer not found");
      layer.visible = !layer.visible;
      layer.lastModified = new Date();
      return layer;
    },

    setLayersVisibility: (_parent, { ids, visible }) => {
      const updatedLayers = layers.filter(l => ids.includes(l.id));
      updatedLayers.forEach(layer => {
        layer.visible = visible;
        layer.lastModified = new Date();
      });
      return updatedLayers;
    },
  },
};
