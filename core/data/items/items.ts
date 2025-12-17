import { Item, ItemCategory } from "../../types/items";

const plants: Item[] = [
    {
        key: "BUNCH_GRASS",
        name: "Bunch of grass",
        description: "A bunch of freshly cut grass.",
        weight: 0.05,
        value: 1,
        category: ItemCategory.Plant,
    },
    {
        key: "NETTLE_LEAF",
        name: "Nettle leaf",
        description: "The leaf from a nettle plant.",
        weight: 0.01,
        value: 2,
        category: ItemCategory.Plant,
    },
    {
        key: "MINT_LEAF",
        name: "Mint leaf",
        description: "The leaf from a mint plant.",
        weight: 0.01,
        value: 5,
        category: ItemCategory.Plant,
    },
    {
        key: "SORREL_LEAF",
        name: "Sorrel leaf",
        description: "The leaf from a sorrel plant.",
        weight: 0.01,
        value: 5,
        category: ItemCategory.Plant,
    },
    {
        key: "LEAF_LITTER",
        name: "Leaf litter",
        description: "Dead, crispy, and a little moldy.",
        weight: 0.01,
        value: 1,
        category: ItemCategory.Plant,
    },
];

const fruit: Item[] = [
    {
        key: "APPLE",
        name: "Apple",
        description: "Crisp, juicy, and perfectly ripe.",
        weight: 0.2,
        value: 20,
        category: ItemCategory.Fruit,
    },
];

const timber: Item[] = [
    // Timber
    {
        key: "HARDWOOD_LOG",
        name: "Hardwood log",
        description: "A dense and strong timber.",
        weight: 1,
        value: 20,
        category: ItemCategory.Timber,
    },
    {
        key: "HARDWOOD_PLANK",
        name: "Hardwood plank",
        description: "A thick, dense plank cut from hardwood logs.",
        weight: 0.3,
        value: 20,
        category: ItemCategory.Timber,
    },
];

const tools: Item[] = [
    // Tools
    {
        key: "KNIFE",
        name: "Knife",
        description: "A short, sharp blade, useful for cutting.",
        weight: 0.5,
        value: 50,
        category: ItemCategory.Tool,
    },
    {
        key: "AXE",
        name: "Axe",
        description: "Heavy, sharp, and great for splitting timber.",
        weight: 5,
        value: 50,
        category: ItemCategory.Tool,
    },
    {
        key: "SHOVEL",
        name: "Shovel",
        description: "Diggy, diggy hole!",
        weight: 3,
        value: 100,
        category: ItemCategory.Tool,
    },
    {
        key: "FISHING_ROD",
        name: "Fishing rod",
        description: "It will do the job: hook, line, and sinker!",
        weight: 2,
        value: 200,
        category: ItemCategory.Tool,
    },
];
const fish: Item[] = [
    {
        key: "TROUT",
        name: "Trout",
        description: "A shiny, speckled fish with a pinkish meat, found in clean shallow waters.",
        weight: 2,
        value: 50,
        category: ItemCategory.Fish,
    },
    {
        key: "CARP",
        name: "Carp",
        description: "A wide bottom-dweller with golden-muddy scales, found in still, murky waters",
        weight: 2,
        value: 30,
        category: ItemCategory.Fish,
    },
    {
        key: "BREAM",
        name: "Bream",
        description: "A simple, silver-bodied fish, often dried or salted for common rations.",
        weight: 1,
        value: 20,
        category: ItemCategory.Fish,
    },
    {
        key: "BASS",
        name: "Bream",
        description: "A sturdy, dark-scaled fish, yielding firm white meat and often served roasted.",
        weight: 1,
        value: 40,
        category: ItemCategory.Fish,
    },
    {
        key: "SALMON",
        name: "Salmon",
        description: "A large, acrobatic fish, renowned for its epic migration and rich, oily meat.",
        weight: 1,
        value: 100,
        category: ItemCategory.Fish,
    },
];

const insects: Item[] = [
    {
        key: "EARTHWORM",
        name: "Earthworm",
        description: "A long thin worm found in the soil, often used as fishing bait.",
        weight: 0.05,
        value: 2,
        category: ItemCategory.Insect,
    },
];

const vegetables: Item[] = [
    {
        key: "POTATO",
        name: "Potato",
        description: "Boil 'em, mash 'em, stick 'em in a stew!",
        weight: 0.2,
        value: 15,
        category: ItemCategory.Vegetable,
    },
];

export default [...plants, ...fruit, ...timber, ...tools, ...fish, ...insects, ...vegetables];
