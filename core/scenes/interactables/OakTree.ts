import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Fell from "../actions/Fell";

export class OakTree extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.Fell, new Fell(this.manager, this.location, this.interactable));
    }
}
