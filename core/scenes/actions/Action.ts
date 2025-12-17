import Scene from "../Scene";
import { SceneData, SceneType } from "../../types/scene";
import { Interactable } from "../../types/interactables";
import { Location } from "../../types/geography";
import GameManager from "../../managers/GameManager";

export class ActionScene<D extends SceneData = SceneData> extends Scene<D> {
    type = SceneType.Action;
    protected location: Location;
    protected interactable: Interactable;
    protected name: string = "Untitled action";

    constructor(manager: GameManager, location: Location, interactable: Interactable) {
        super(manager);
        this.location = location;
        this.interactable = interactable;
    }

    async prepare(): Promise<void> {}

    public async render() {
        this.setTitle(`${this.location.name} > ${this.interactable.name} > ${this.name}`);
        this.showCharacterHeader();
        this.showTitle();
    }
}
