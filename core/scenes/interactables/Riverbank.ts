import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Fishing from "../actions/Fish";

export class Riverbank extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.CastRod, new Fishing(this.manager, this.location, this.interactable, "RIVER_DOWNSTREAM"));
    }
}
