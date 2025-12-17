import Scene from "./Scene";
import { Renderable } from "../types/scene";
import { Interactable } from "../types/interactables";
import { Location } from "../types/geography";
import GameManager from "../managers/GameManager";

export class Interact extends Scene implements Renderable {
    location: Location;
    interactables: Interactable[];
    constructor(manager: GameManager, location: Location, interctables: Interactable[]) {
        super(manager);
        this.location = location;
        this.interactables = interctables;
    }

    async render() {
        this.showCharacterHeader();
        this.ui.writeLine(this.location.name);
        this.ui.line();
        const options: Record<string, Interactable> = {};
        for (const interactable of this.interactables) {
            options[interactable.name] = interactable;
        }
        const choice = await this.ui.select(options);
        if (choice === null) {
            return this.manager.back();
        }
        const scene = this.manager.interactableSceneFactory.getScene(choice.key);
        this.manager.next(new scene(this.manager, this.location, choice));
    }
}
