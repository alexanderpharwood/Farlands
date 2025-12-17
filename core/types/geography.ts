import { InteractableKey } from "./interactables";

export enum WeatherCondition {
    Sunny = "SUNNY",
    Overcast = "OVERCAST",
    Raining = "RAINING",
    Snowing = "SNOWING",
}

export enum EnvironmentalCondition {
    // Terrain Type
    Grassland = "GRASSLAND", // Open meadows, fields, village greens
    Forest = "FOREST", // Woodland or dense tree cover
    Woodland = "WOODLAND", // Woodland or dense tree cover
    Hills = "HILLS", // Rolling elevation, not mountainous
    Mountain = "MOUNTAIN", // Steep, rocky, high ground
    Desert = "DESERT", // Arid, sandy, sparsely vegetated terrain
    Riverbank = "RIVERBANK", // Alongside a river or stream
    Lakeside = "LAKESIDE", // Edge of a still water body
    Coastal = "COASTAL", // Near the sea or estuary
    Swamp = "SWAMP", // Marshy, boggy terrain
    Cave = "CAVE", // Underground or enclosed stone area
    Cultivated = "CULTIVATED", // Managed or farmed land — crop fields, orchards, or tended pastures

    // Vegetation
    Barren = "BARREN", // Little to no vegetation
    Fertile = "FERTILE", // Healthy, balanced plant life
    Overgrown = "OVERGROWN", // Dense, tangled, or wild vegetation

    // Moisture / Humidity
    Arid = "ARID", // Dry, dusty, minimal rainfall
    Mesic = "MESIC", // Average balanced conditions
    Humid = "HUMID", // Moist or damp environment

    // Temperature / Climate
    Cold = "COLD", // Frost, chill, snow
    Temperate = "TEMPERATE", // Typical temperate conditions
    Hot = "HOT", // Harsh, sun-baked environment

    // Proximity / Context
    Rural = "RURAL", // Countryside or farmland: humanly occupied by sparsely populated
    Settlement = "SETTLEMENT", // Within a village or small town
    Urban = "URBAN", // Within a larger town or city
    Wilderness = "WILDERNESS", // Untamed, far from civilisation
    Indoor = "INDOOR", // Inside a man-made structure
    Underground = "UNDERGROUND", // inside a cave / cellar

    // Elevation
    Lowland = "LOWLAND", // Valley or flat plain
    Midland = "MIDLAND", // Rolling hills or elevated plateau: mid-height terrain
    Highland = "HIGHLAND", // Elevated, exposed land
}

export interface Location {
    name: string;
    description: string;
    key: string;
    parish: string;
    conditions: EnvironmentalCondition[];
    interactables: InteractableKey[];
    navigation: {
        north?: string;
        east?: string;
        south?: string;
        west?: string;
    };
}

export interface Parish {
    name: string;
    description: string;
    key: string;
    shire: string;
}

export interface Shire {
    name: string;
    description: string;
    key: string;
    realm: string;
}

export interface Realm {
    name: string;
    description: string;
    key: string;
}

export interface ParishMap {
    parish: string;
    map: string[];
}
