import { InteractableScene } from "./Interactable";
import { InteractableActionVerb } from "../../types/interactables";
import SawLogs from "../actions/SawLogs";

export class Sawmill extends InteractableScene {
    async prepare() {
        this.setAction(InteractableActionVerb.SawLogs, new SawLogs(this.manager, this.location, this.interactable));
    }
}
