import { EnvironmentalCondition } from "./geography";

export enum InteractableCategory {
    Flora = "FLORA",
    Fauna = "FAUNA",
    Terrain = "TERRAIN",
    Structure = "STRUCTURE",
    Container = "CONTAINER",
    Item = "ITEM",
    Signage = "SIGNAGE",
    Portal = "PORTAL",
    Person = "PERSON",
    Building = "BUILDING", // More specific? Shop, pub, etc?
    Transportation = "TRANSPORTATION",
}

/**
 * Describes where and how an interactable can appear.
 * The location must satisfy:
 * - all of the `all` factors, OR
 * - at least one of the `any` factors.
 */
export interface InteractableConditions {
    all?: EnvironmentalCondition[];
    any?: EnvironmentalCondition[];
    modifiers?: {
        condition: EnvironmentalCondition;
        probability?: number;
        quantity?: number;
    }[];
    /** Base chance (0–1) for this interactable to spawn when conditions are met. */
    probability: number;
    /** Average quantity spawned if it appears (used for scaling). */
    quantity: number;
}

export enum InteractableKey {
    // // Flora
    // Plants
    LongGrass = "LONG_GRASS",
    Nettle = "NETTLE",
    Mint = "MINT",
    Sorrel = "SORREL",
    LeafLitter = "LEAF_LITTER",

    // Geological
    LooseSoil = "LOOSE_SOIL",

    // Trees
    OakTree = "OAK_TREE",
    AppleTree = "APPLE_TREE",

    // Water
    Riverbank = "RIVERBANK",
    Pond = "POND",

    // Merchants & Social
    GeneralStore = "GENERAL_STORE",

    // Farming
    CompostBin = "COMPOST_BIN",

    // Transportation
    RiverBilFerry = "RIVER_BIL_FERRY",

    // Construction & Crafting
    Sawmill = "SAWMILL",
}

export interface Interactable {
    key: InteractableKey;
    name: string;
    description: string;
    category: InteractableCategory;
}

export enum InteractableActionKey {
    // 🪓 Resource-Gathering
    Harvest = "HARVEST",
    Fell = "FELL",
    Mine = "MINE",
    Fish = "FISH",
    Forage = "FORAGE",
    // 🧭 Exploration & Interaction
    Take = "TAKE", // as you would a stone
    Collect = "COLLECT", // as you would some water
    Use = "USE",
    Open = "OPEN",
    Inspect = "INSPECT",
    Break = "BREAK",
    // 🏠 World & Navigation
    Travel = "TRAVEL",
    // 🧍 Character & Fauna
    Talk = "TALK",
    Trade = "TRADE",
    Tame = "TAME",
}

export enum InteractableActionVerb {
    Inspect = "Inspect",
    Fell = "Fell",
    Climb = "Climb",
    Harvest = "Harvest",
    CastRod = "Cast rod",
    Buy = "Buy",
    Sell = "Sell",
    Deposit = "Deposit",
    Travel = "Travel",
    Gather = "Gather",
    GatherFruit = "Gather fruit",
    Dig = "Dig",
    Use = "Use",
    SawLogs = "Saw logs",
}
