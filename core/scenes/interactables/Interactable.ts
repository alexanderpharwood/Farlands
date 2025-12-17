import Scene from "../Scene";
import { SceneData, SceneType } from "../../types/scene";
import { Interactable, InteractableActionVerb } from "../../types/interactables";
import { ActionScene } from "../actions/Action";
import Inspect from "../actions/Inspect";
import { Location } from "../../types/geography";
import GameManager from "../../managers/GameManager";

export class InteractableScene<D extends SceneData = SceneData> extends Scene<D> {
    type = SceneType.Interactable;
    protected location: Location;
    protected interactable: Interactable;
    protected actions: Map<InteractableActionVerb, ActionScene> = new Map();

    constructor(manager: GameManager, location: Location, interactable: Interactable) {
        super(manager);
        this.location = location;
        this.interactable = interactable;
        this.setAction(InteractableActionVerb.Inspect, new Inspect(this.manager, this.location, this.interactable));
    }

    async prepare(): Promise<void> {}

    protected setAction(verb: InteractableActionVerb, handler: ActionScene) {
        this.actions.set(verb, handler);
    }

    public async render() {
        this.setTitle(`${this.location.name} > ${this.interactable.name}`);
        this.showCharacterHeader();
        this.showTitle();
        this.ui.line();
        await this.listActions();
    }

    protected async listActions() {
        const actionScene = await this.ui.select(Object.fromEntries(this.actions));
        if (actionScene === null) {
            return this.manager.back();
        }

        this.manager.next(actionScene);
    }

    public async inspect() {
        this.ui.clear();
        await this.ui.writeLineAnimated(this.interactable.description);
        await this.ui.continue();
    }
}
