import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Gather from "../actions/Gather";

export class AppleTree extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.GatherFruit, new Gather(this.manager, this.location, this.interactable));
    }
}
