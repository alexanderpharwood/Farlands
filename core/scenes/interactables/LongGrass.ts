import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Harvest from "../actions/Gather";

export class LongGrass extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.Gather, new Harvest(this.manager, this.location, this.interactable));
    }
}
