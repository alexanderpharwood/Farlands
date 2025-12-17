import { EnvironmentalCondition, Location } from "../../types/geography";
import { InteractableKey } from "../../types/interactables";

const data: Location[] = [
    {
        key: "BILBROOK_PASTURES",
        name: "Pastures",
        description: "Rolling fields crossed by hedges and low stone walls.",
        parish: "BILBROOK",
        navigation: {
            north: "NORTH_DOWNS_VALLEY_BOTTOM",
            east: "BILBROOK_GABLES_FARM",
            south: "BILBROOK_ORCHARD",
        },
        conditions: [
            EnvironmentalCondition.Cultivated,
            EnvironmentalCondition.Fertile,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
        ],
        interactables: [InteractableKey.LongGrass, InteractableKey.Nettle],
    },
    {
        key: "BILBROOK_GABLES_FARM",
        name: "Gables Farm",
        description: "A working farm with broad fields and well-tended pastures.",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_PASTURES",
            east: "BILBROOK_VILLAGE_GREEN",
            south: "BILBROOK_ORCHARD",
        },
        conditions: [
            EnvironmentalCondition.Cultivated,
            EnvironmentalCondition.Fertile,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
        ],
        interactables: [
            InteractableKey.CompostBin,
            InteractableKey.Sawmill,
            InteractableKey.Nettle,
            InteractableKey.LongGrass,
            InteractableKey.LooseSoil,
        ],
    },
    {
        key: "BILBROOK_PILLOW_MOUND",
        name: "Pillow Mound",
        description: "A prominent rise covered in wildflowers and scrub, with views across the village.",
        parish: "BILBROOK",
        navigation: {
            south: "BILBROOK_EAST_COPSE",
        },
        conditions: [EnvironmentalCondition.Rural, EnvironmentalCondition.Settlement, EnvironmentalCondition.Temperate],
        interactables: [InteractableKey.OakTree],
    },
    {
        key: "BILBROOK_ORCHARD",
        name: "The Orchard",
        description: "Neat rows of fruit trees, heavy with apples and pears.",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_GABLES_FARM",
            east: "BILBROOK_VILLAGE_GREEN",
            south: "BILBROOK_WATERMEADOW",
        },
        conditions: [
            EnvironmentalCondition.Cultivated,
            EnvironmentalCondition.Fertile,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
        ],
        interactables: [InteractableKey.LongGrass, InteractableKey.AppleTree],
    },
    {
        key: "BILBROOK_VILLAGE_GREEN",
        name: "The Village Green",
        description: "A grassy common with a pond and benches, where villagers gather for fairs and festivals.",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_GABLES_FARM",
            east: "BILBROOK_EAST_COPSE",
            south: "BILBROOK_THE_LOCK",
            west: "BILBROOK_ORCHARD",
        },
        conditions: [
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
            EnvironmentalCondition.Fertile,
        ],
        interactables: [InteractableKey.GeneralStore, InteractableKey.Pond],
    },
    {
        key: "BILBROOK_EAST_COPSE",
        name: "The Copse",
        description: "A dense thicket of trees and undergrowth on the outskirts of the village.",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_PILLOW_MOUND",
            west: "BILBROOK_VILLAGE_GREEN",
        },
        conditions: [
            EnvironmentalCondition.Woodland,
            EnvironmentalCondition.Overgrown,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
            EnvironmentalCondition.Fertile,
        ],
        interactables: [InteractableKey.OakTree, InteractableKey.Nettle, InteractableKey.Sorrel, InteractableKey.LeafLitter],
    },
    {
        key: "BILBROOK_WATERMEADOW",
        name: "The Watermeadow",
        description: "Flat grassland with drainage channels and wildflowers, often flooded when the river is high.",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_VILLAGE_GREEN",
            east: "BILBROOK_THE_LOCK",
        },
        conditions: [
            EnvironmentalCondition.Fertile,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
            EnvironmentalCondition.Humid,
        ],
        interactables: [InteractableKey.LongGrass, InteractableKey.Nettle, InteractableKey.Mint],
    },
    {
        key: "BILBROOK_THE_LOCK",
        name: "The Lock",
        description: "Something about a lock and jetty ofr the ferry and boats moored",
        parish: "BILBROOK",
        navigation: {
            north: "BILBROOK_VILLAGE_GREEN",
            west: "BILBROOK_WATERMEADOW",
        },
        conditions: [
            EnvironmentalCondition.Riverbank,
            EnvironmentalCondition.Fertile,
            EnvironmentalCondition.Rural,
            EnvironmentalCondition.Settlement,
            EnvironmentalCondition.Temperate,
        ],
        interactables: [InteractableKey.Riverbank, InteractableKey.RiverBilFerry],
    },

    // The North Downs
    {
        key: "NORTH_DOWNS_VALLEY_BOTTOM",
        name: "Valley Bottom",
        description: "The lowermost section of the valley leading into the hills of the downs.",
        parish: "THE_NORTH_DOWNS",
        navigation: {
            south: "BILBROOK_PASTURES",
        },
        conditions: [EnvironmentalCondition.Fertile, EnvironmentalCondition.Rural, EnvironmentalCondition.Temperate],
        interactables: [InteractableKey.OakTree],
    },

    // Bilbury
    {
        key: "BILBURY_MARKET_SQUARE",
        name: "Market Square",
        description: "The central square of the town, usually busling with vendors and townspeople.",
        parish: "BILBURY",
        navigation: {
            south: "BILBURY_DOCKS",
        },
        conditions: [EnvironmentalCondition.Urban, EnvironmentalCondition.Temperate],
        interactables: [],
    },
    {
        key: "BILBURY_DOCKS",
        name: "The Docks",
        description: "A large water basin just off the river where boats moor and unload.",
        parish: "BILBURY",
        navigation: {
            north: "BILBURY_MARKET_SQUARE",
        },
        conditions: [EnvironmentalCondition.Urban, EnvironmentalCondition.Temperate],
        interactables: [InteractableKey.RiverBilFerry],
    },
];

export default data;
