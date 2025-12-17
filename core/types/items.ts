export interface Item {
    name: string;
    key: string;
    description: string;
    weight: number;
    value: number;
    category: ItemCategory;
}

export enum ItemCategory {
    Tool = "TOOL",
    Plant = "PLANT",
    Fruit = "FRUIT",
    Vegetable = "VEGETABLE",
    Timber = "TIMBER",
    Fish = "FISH",
    Insect = "INSECT",
}
