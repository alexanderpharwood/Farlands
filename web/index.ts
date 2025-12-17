import GameManager from "../core/managers/GameManager";
import DisplayDriver from "./DisplayDriver";
import AudioDriver from "./AudioDriver";

const inputHandler = (value: string) => manager.sendInput(value);

const manager = new GameManager(new DisplayDriver(inputHandler), new AudioDriver());

export default manager;
