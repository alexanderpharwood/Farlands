import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import Deposit from "../actions/Deposit";

export class CompostBin extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.Deposit, new Deposit(this.manager, this.location, this.interactable));
    }
}
