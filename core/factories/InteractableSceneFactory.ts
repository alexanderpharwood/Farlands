import { Interactable, InteractableKey } from "../types/interactables";
import { Location } from "../types/geography";
import { InteractableScene } from "../scenes/interactables/Interactable";
import { OakTree } from "../scenes/interactables/OakTree";
import { LongGrass } from "../scenes/interactables/LongGrass";
import { Nettle } from "../scenes/interactables/Nettle";
import { Mint } from "../scenes/interactables/Mint";
import { Sorrel } from "../scenes/interactables/Sorrel";
import { LeafLitter } from "../scenes/interactables/LeafLitter";
import { AppleTree } from "../scenes/interactables/AppleTree";
import { Pond } from "../scenes/interactables/Pond";
import { Riverbank } from "../scenes/interactables/Riverbank";
import { GeneralStore } from "../scenes/interactables/GeneralStore";
import { CompostBin } from "../scenes/interactables/CompostBin";
import { RiverBilFerry } from "../scenes/interactables/RiverBilFerry";
import { LooseSoil } from "../scenes/interactables/LooseSoil";
import GameManager from "../managers/GameManager";
import { Sawmill } from "../scenes/interactables/Sawmill";

export type InteractableRenderableConstructor<T extends InteractableScene = InteractableScene> = new (
    manager: GameManager,
    location: Location,
    interactable: Interactable
) => T;

type SceneRegistry = {
    [InteractableKey.LongGrass]: typeof LongGrass;
    [InteractableKey.OakTree]: typeof OakTree;
    [InteractableKey.Nettle]: typeof Nettle;
    [InteractableKey.Mint]: typeof Mint;
    [InteractableKey.Sorrel]: typeof Sorrel;
    [InteractableKey.LeafLitter]: typeof LeafLitter;
    [InteractableKey.AppleTree]: typeof AppleTree;
    [InteractableKey.Riverbank]: typeof Riverbank;
    [InteractableKey.Pond]: typeof Pond;
    [InteractableKey.GeneralStore]: typeof GeneralStore;
    [InteractableKey.CompostBin]: typeof CompostBin;
    [InteractableKey.RiverBilFerry]: typeof RiverBilFerry;
    [InteractableKey.LooseSoil]: typeof LooseSoil;
    [InteractableKey.Sawmill]: typeof Sawmill;
};

export default class InteractableSceneFactory {
    private sceneMap: SceneRegistry = {
        [InteractableKey.LongGrass]: LongGrass,
        [InteractableKey.OakTree]: OakTree,
        [InteractableKey.Nettle]: Nettle,
        [InteractableKey.Mint]: Mint,
        [InteractableKey.Sorrel]: Sorrel,
        [InteractableKey.LeafLitter]: LeafLitter,
        [InteractableKey.AppleTree]: AppleTree,
        [InteractableKey.Pond]: Pond,
        [InteractableKey.Riverbank]: Riverbank,
        [InteractableKey.GeneralStore]: GeneralStore,
        [InteractableKey.CompostBin]: CompostBin,
        [InteractableKey.RiverBilFerry]: RiverBilFerry,
        [InteractableKey.LooseSoil]: LooseSoil,
        [InteractableKey.Sawmill]: Sawmill,
    };

    public getScene<K extends InteractableKey>(key: K): SceneRegistry[K] {
        const sceneClass = this.sceneMap[key];
        if (sceneClass === undefined) {
            throw new Error(`Scene not found for key: ${key}`);
        }
        return sceneClass;
    }
}
