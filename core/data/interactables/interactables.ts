import { Interactable, InteractableCategory, InteractableKey } from "../../types/interactables";

const data: Interactable[] = [
    // // Flora
    // Plants
    {
        key: InteractableKey.LongGrass,
        name: "Long grass",
        description: "A common plant in many regions, often harvested for animal feed.",
        category: InteractableCategory.Flora,
    },
    {
        key: InteractableKey.Nettle,
        name: "Nettle",
        description: "A small plant with furry leaves, often used to make tea.",
        category: InteractableCategory.Fauna,
    },
    {
        key: InteractableKey.Mint,
        name: "Mint",
        description: "A small herb with a fresh aroma and bright green leaves, often used in cooking.",
        category: InteractableCategory.Fauna,
    },
    {
        key: InteractableKey.Sorrel,
        name: "Sorrel",
        description: "A small leaf in the shape of a clover, with a sharp, apple-like flavour, often used in cooking.",
        category: InteractableCategory.Fauna,
    },
    {
        key: InteractableKey.AppleTree,
        name: "Apple tree",
        description: "A large tree bearing lovely fruit",
        category: InteractableCategory.Fauna,
    },
    {
        key: InteractableKey.LeafLitter,
        name: "Leaf litter",
        description: "Dried, dead leaves from the canopy overhead.",
        category: InteractableCategory.Fauna,
    },
    // vegetable plots (carrots, etc)
    // mushrooms

    // Geological
    {
        key: InteractableKey.LooseSoil,
        name: "Loose soil",
        description: "The soil had come loose and would be easily dug out.",
        category: InteractableCategory.Terrain,
    },

    // Trees
    {
        key: InteractableKey.OakTree,
        name: "Oak Tree",
        description: "A large and sturdy tree producing a hard and robust timber.",
        category: InteractableCategory.Flora,
    },

    //Water
    {
        key: InteractableKey.Riverbank,
        name: "Riverbank",
        description: "Where the river meets the land.",
        category: InteractableCategory.Terrain,
    },
    {
        key: InteractableKey.Pond,
        name: "Pond",
        description: "A small body of still, murky water.",
        category: InteractableCategory.Terrain,
    },

    // Trading & Social
    {
        key: InteractableKey.GeneralStore,
        name: "General store",
        description: "The place to go for basic supplies.",
        category: InteractableCategory.Building,
    },

    // Farming
    {
        key: InteractableKey.CompostBin,
        name: "Compost bin",
        description: "Fill it with organics and watch the mulch mature.",
        category: InteractableCategory.Container,
    },

    // Transportation
    {
        key: InteractableKey.RiverBilFerry,
        name: "The River Bil Ferry",
        description: "The ferry service operating along the length of the River Bil.",
        category: InteractableCategory.Transportation,
    },

    // Construction & Crafting
    {
        key: InteractableKey.Sawmill,
        name: "Sawmill",
        description: "Turning raw logs into useful planks.",
        category: InteractableCategory.Structure,
    },
];

export default data;
