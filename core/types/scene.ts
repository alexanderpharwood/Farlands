export type SceneData = Record<string, any>;

export interface Renderable {
    render: () => Promise<void>;
    prepare: () => Promise<void>;
    duration: number;
    ready: boolean;
    title: string;
    type: SceneType;
}

export type SceneActionHandler = () => Promise<void>;

export enum SceneType {
    Scene = "SCENE",
    Location = "LOCATION",
    Interactable = "INTERACTABLE",
    Action = "ACTION",
    Navigation = "NAVIGATION",
    Inventory = "INVENTORY",
}
