import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Dig from "../actions/Dig";

export class LooseSoil extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.Dig, new Dig(this.manager, this.location, this.interactable));
    }
}
